import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { Bucket, Data, Entry, Habit, PlanItem } from './types'
import { monthKey, today } from './dates'
import { buildSample } from './sample'

export const uid = () => Math.random().toString(36).slice(2, 10)

export const HABIT_LIMIT = 3

export const emptyData = (): Data => ({
  buckets: [],
  entries: [],
  timeline: {},
  monthPlan: [],
  habits: [],
  habitLog: {},
})

interface Actions {
  finishOnboarding: () => void
  loadSample: () => void
  replaceAll: (data: Data) => void
  reset: () => void

  addBucket: (name: string, color: string) => void
  updateBucket: (id: string, patch: Partial<Bucket>) => void
  deleteBucket: (id: string) => void

  addEntry: (e: Omit<Entry, 'id' | 'createdAt'>) => void
  updateEntry: (id: string, patch: Partial<Entry>) => void
  deleteEntry: (id: string) => void
  setPriority: (id: string, p?: 1 | 2 | 3) => void
  migrateEntry: (id: string, toDate: string) => void
  dropEntry: (id: string) => void

  setTimeline: (date: string, text: string) => void

  addPlan: (p: Omit<PlanItem, 'id' | 'done'>) => void
  updatePlan: (id: string, patch: Partial<PlanItem>) => void
  deletePlan: (id: string) => void

  /** Returns false when the month already has 3 habits. */
  addHabit: (h: Omit<Habit, 'id' | 'plan'>) => boolean
  updateHabit: (id: string, patch: Partial<Habit>) => void
  deleteHabit: (id: string) => void
  setHabitWeek: (id: string, week: number, days: number[]) => void
  toggleHabitDay: (id: string, date: string) => void
}

type State = Data & { onboarded: boolean } & Actions

const patchIn = <T extends { id: string }>(list: T[], id: string, patch: Partial<T>) =>
  list.map((x) => (x.id === id ? { ...x, ...patch } : x))

export const useStore = create<State>()(
  persist(
    (set, get) => ({
      ...emptyData(),
      onboarded: false,

      finishOnboarding: () => set({ onboarded: true }),
      loadSample: () => {
        const sample = buildSample()
        const s = get()
        // Keep anything the user already made; sample buckets with a clashing name are skipped.
        const names = new Set(s.buckets.map((b) => b.name.toLowerCase()))
        const remap: Record<string, string | undefined> = {}
        const newBuckets = [...s.buckets]
        for (const b of sample.buckets) {
          if (names.has(b.name.toLowerCase())) {
            remap[b.id] = s.buckets.find((x) => x.name.toLowerCase() === b.name.toLowerCase())!.id
          } else {
            newBuckets.push(b)
            remap[b.id] = b.id
          }
        }
        const fix = <T extends { bucketId?: string }>(x: T) => ({ ...x, bucketId: x.bucketId && remap[x.bucketId] })
        const month = monthKey(today())
        set({
          buckets: newBuckets,
          entries: [...s.entries, ...sample.entries.map(fix)],
          timeline: { ...sample.timeline, ...s.timeline },
          monthPlan: [...s.monthPlan, ...sample.monthPlan.map(fix)],
          habits: s.habits.some((h) => h.month === month) ? s.habits : [...s.habits, ...sample.habits],
          habitLog: { ...sample.habitLog, ...s.habitLog },
        })
      },
      replaceAll: (data) => set({ ...emptyData(), ...data, onboarded: true }),
      reset: () => set({ ...emptyData(), onboarded: false }),

      addBucket: (name, color) => set((s) => ({ buckets: [...s.buckets, { id: uid(), name, color }] })),
      updateBucket: (id, patch) => set((s) => ({ buckets: patchIn(s.buckets, id, patch) })),
      deleteBucket: (id) =>
        set((s) => ({
          buckets: s.buckets.filter((b) => b.id !== id),
          entries: s.entries.map((e) => (e.bucketId === id ? { ...e, bucketId: undefined } : e)),
          monthPlan: s.monthPlan.map((p) => (p.bucketId === id ? { ...p, bucketId: undefined } : p)),
        })),

      addEntry: (e) => set((s) => ({ entries: [...s.entries, { ...e, id: uid(), createdAt: Date.now() }] })),
      updateEntry: (id, patch) => set((s) => ({ entries: patchIn(s.entries, id, patch) })),
      deleteEntry: (id) => set((s) => ({ entries: s.entries.filter((e) => e.id !== id) })),
      setPriority: (id, p) =>
        set((s) => {
          const target = s.entries.find((e) => e.id === id)
          if (!target) return s
          return {
            entries: s.entries.map((e) => {
              if (e.id === id) return { ...e, priority: p }
              // A rank belongs to one action per day: whoever held it takes the mover's old rank (a swap).
              if (p && e.date === target.date && e.priority === p) return { ...e, priority: target.priority }
              return e
            }),
          }
        }),
      migrateEntry: (id, toDate) =>
        set((s) => {
          const src = s.entries.find((e) => e.id === id)
          if (!src) return s
          const copy: Entry = {
            id: uid(),
            date: toDate,
            type: 'action',
            text: src.text,
            bucketId: src.bucketId,
            migratedFrom: src.date,
            createdAt: Date.now(),
          }
          return { entries: [...patchIn(s.entries, id, { status: 'migrated', priority: undefined }), copy] }
        }),
      dropEntry: (id) => set((s) => ({ entries: patchIn(s.entries, id, { status: 'dropped', priority: undefined }) })),

      setTimeline: (date, text) =>
        set((s) => {
          const timeline = { ...s.timeline }
          if (text) timeline[date] = text
          else delete timeline[date]
          return { timeline }
        }),

      addPlan: (p) => set((s) => ({ monthPlan: [...s.monthPlan, { ...p, id: uid(), done: false }] })),
      updatePlan: (id, patch) => set((s) => ({ monthPlan: patchIn(s.monthPlan, id, patch) })),
      deletePlan: (id) => set((s) => ({ monthPlan: s.monthPlan.filter((p) => p.id !== id) })),

      addHabit: (h) => {
        if (get().habits.filter((x) => x.month === h.month).length >= HABIT_LIMIT) return false
        set((s) => ({ habits: [...s.habits, { ...h, id: uid(), plan: {} }] }))
        return true
      },
      updateHabit: (id, patch) => set((s) => ({ habits: patchIn(s.habits, id, patch) })),
      deleteHabit: (id) =>
        set((s) => ({
          habits: s.habits.filter((h) => h.id !== id),
          habitLog: Object.fromEntries(Object.entries(s.habitLog).filter(([k]) => !k.startsWith(id + '|'))),
        })),
      setHabitWeek: (id, week, days) =>
        set((s) => ({
          habits: s.habits.map((h) => (h.id === id ? { ...h, plan: { ...h.plan, [week]: days } } : h)),
        })),
      toggleHabitDay: (id, date) =>
        set((s) => {
          const habitLog = { ...s.habitLog }
          const k = `${id}|${date}`
          if (habitLog[k]) delete habitLog[k]
          else habitLog[k] = true
          return { habitLog }
        }),
    }),
    { name: 'daybook.v1' },
  ),
)

/** Pure data snapshot (no actions) for export. */
export const snapshot = (): Data => {
  const { buckets, entries, timeline, monthPlan, habits, habitLog } = useStore.getState()
  return { buckets, entries, timeline, monthPlan, habits, habitLog }
}

// ── Ephemeral UI state (not persisted) ──────────────────────────────────────

export type View = 'daily' | 'calendar' | 'monthly' | 'index'

interface UI {
  view: View
  date: string
  month: string
  query: string
  modal: null | 'buckets' | 'backup'
  /** The entry being dragged towards a Top 3 slot, if any. */
  dragId: string | null
  set: (p: Partial<Omit<UI, 'set' | 'goToDay'>>) => void
  goToDay: (date: string) => void
}

export const useUI = create<UI>()((set) => ({
  view: 'daily',
  date: today(),
  month: monthKey(today()),
  query: '',
  modal: null,
  dragId: null,
  set: (p) => set(p),
  goToDay: (date) => set({ view: 'daily', date }),
}))

export const useBucket = (id?: string) => useStore((s) => s.buckets.find((b) => b.id === id))
