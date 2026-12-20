import { Check, ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import HabitRingCard from '../components/HabitRingCard'
import { AutoText, Btn, BucketPicker, Checkbox, ColorPicker, IconBtn, Modal, SectionTitle } from '../components/ui'
import { ACCENT, bstyle, PALETTE } from '../lib/colors'
import { addMonths, daysInMonth, fmt, monthDate, monthKey, parse, today, WEEK_LETTERS } from '../lib/dates'
import { HABIT_LIMIT, useStore, useUI } from '../lib/store'
import type { Habit } from '../lib/types'

export default function MonthlyLog() {
  const month = useUI((s) => s.month)
  const setUI = useUI((s) => s.set)
  const allHabits = useStore((s) => s.habits)
  const habits = allHabits.filter((h) => h.month === month)
  const isCurrent = month === monthKey(today())

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold text-mute">Monthly log</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {fmt(`${month}-01`, { month: 'long' })} <span className="font-semibold text-mute">{month.slice(0, 4)}</span>
          </h1>
        </div>
        <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-pill">
          <IconBtn label="Previous month" onClick={() => setUI({ month: addMonths(month, -1) })}>
            <ChevronLeft size={18} />
          </IconBtn>
          <button onClick={() => setUI({ month: monthKey(today()) })} disabled={isCurrent} className="h-9 rounded-full px-3 text-[13px] font-bold disabled:text-mute">
            This month
          </button>
          <IconBtn label="Next month" onClick={() => setUI({ month: addMonths(month, 1) })}>
            <ChevronRight size={18} />
          </IconBtn>
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
        <Timeline month={month} habits={habits} />
        <div className="space-y-6">
          <ActionPlan month={month} />
          <Habits month={month} habits={habits} />
        </div>
      </div>
    </div>
  )
}

// ── Left page: what actually happened ───────────────────────────────────────

function Timeline({ month, habits }: { month: string; habits: Habit[] }) {
  const timeline = useStore((s) => s.timeline)
  const log = useStore((s) => s.habitLog)
  const { setTimeline, toggleHabitDay } = useStore.getState()
  const goToDay = useUI((s) => s.goToDay)
  const t = today()
  const cols = { gridTemplateColumns: `30px 16px minmax(0,1fr) ${habits.map(() => '26px').join(' ')}` }

  return (
    <section className="card p-5">
      <SectionTitle hint="One line a day: what actually happened">Timeline</SectionTitle>
      {habits.length > 0 && (
        <div className="mb-1 grid items-center gap-x-2 px-1" style={cols}>
          <span className="col-span-3" />
          {habits.map((h) => (
            <span key={h.id} style={bstyle(h.color)} title={h.name} className="grid h-6 w-6 place-items-center justify-self-center rounded-full b-fill text-[11px] font-extrabold">
              {h.letter}
            </span>
          ))}
        </div>
      )}
      <div>
        {Array.from({ length: daysInMonth(month) }, (_, i) => {
          const day = i + 1
          const date = monthDate(month, day)
          const wd = parse(date).getDay()
          const weekend = wd === 0 || wd === 6
          return (
            <div
              key={date}
              style={{ ...cols, ...bstyle(ACCENT) }}
              className={`grid h-9 items-center gap-x-2 rounded-full px-1 ${date === t ? 'b-soft' : ''} ${day % 7 === 0 ? 'mb-2' : ''}`}
            >
              <button
                onClick={() => goToDay(date)}
                title="Open daily log"
                className={`grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${date === t ? 'b-fill' : 'hover:bg-well'}`}
              >
                {day}
              </button>
              <span className={`text-center text-[11px] font-bold ${weekend ? 'text-[#c3c3cd]' : 'text-mute'}`}>{WEEK_LETTERS[wd]}</span>
              <input
                value={timeline[date] ?? ''}
                maxLength={70}
                onChange={(e) => setTimeline(date, e.target.value)}
                aria-label={`${fmt(date, { month: 'long', day: 'numeric' })}: what happened`}
                placeholder={date === t ? 'The most noteworthy thing today…' : ''}
                className="hand-sm h-8 w-full min-w-0 border-b border-dashed border-line bg-transparent placeholder:text-[#c3c3cd] focus:border-[var(--b)]"
              />
              {habits.map((h) => {
                const done = !!log[`${h.id}|${date}`]
                return (
                  <button
                    key={h.id}
                    onClick={() => toggleHabitDay(h.id, date)}
                    aria-pressed={done}
                    aria-label={`${h.name}, ${fmt(date, { month: 'short', day: 'numeric' })}`}
                    style={bstyle(h.color)}
                    className="group grid h-7 w-[26px] place-items-center justify-self-center"
                  >
                    {done ? (
                      <span className="grid h-5 w-5 place-items-center rounded-full b-fill">
                        <Check size={12} strokeWidth={3.5} />
                      </span>
                    ) : (
                      <span className="h-1.5 w-1.5 rounded-full bg-[#dadae1] group-hover:scale-150" />
                    )}
                  </button>
                )
              })}
            </div>
          )
        })}
      </div>
      {habits.length > 0 && (
        <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 border-t border-line pt-4">
          {habits.map((h) => (
            <span key={h.id} style={bstyle(h.color)} className="inline-flex items-center gap-1.5">
              <span className="grid h-5 w-5 place-items-center rounded-full b-fill text-[10px] font-extrabold">{h.letter}</span>
              <span className="hand-sm">{h.name}</span>
            </span>
          ))}
        </div>
      )}
    </section>
  )
}

// ── Right page: what I intend to act on ─────────────────────────────────────

function ActionPlan({ month }: { month: string }) {
  const all = useStore((s) => s.monthPlan)
  const buckets = useStore((s) => s.buckets)
  const { addPlan, updatePlan, deletePlan } = useStore.getState()
  const [text, setText] = useState('')
  const [bucketId, setBucketId] = useState<string>()
  const items = all.filter((p) => p.month === month)
  const color = (id?: string) => buckets.find((b) => b.id === id)?.color

  return (
    <section className="card p-5">
      <SectionTitle hint={items.length ? `${items.filter((p) => p.done).length} of ${items.length}` : 'Keep it short'}>Monthly action plan</SectionTitle>
      <div className="space-y-1">
        {items.length === 0 && <p className="px-1 py-3 text-sm text-mute">The handful of actions that matter most this month.</p>}
        {items.map((p) => (
          <div key={p.id} style={bstyle(color(p.bucketId))} className="group flex min-h-11 items-center gap-2.5 rounded-2xl px-1.5">
            <Checkbox checked={p.done} onChange={(done) => updatePlan(p.id, { done })} />
            <AutoText
              value={p.text}
              maxLength={100}
              label="Plan item"
              onChange={(text) => updatePlan(p.id, { text })}
              className={`hand py-1 ${p.done ? 'text-mute line-through' : ''}`}
            />
            <BucketPicker compact value={p.bucketId} onChange={(b) => updatePlan(p.id, { bucketId: b })} />
            <button
              onClick={() => deletePlan(p.id)}
              aria-label="Delete plan item"
              className="grid h-7 w-7 place-items-center rounded-full text-mute opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-[#fdeeee] hover:text-[#d85c5c]"
            >
              <Trash2 size={15} />
            </button>
          </div>
        ))}
      </div>
      <form
        style={bstyle(color(bucketId) ?? ACCENT)}
        onSubmit={(e) => {
          e.preventDefault()
          if (!text.trim()) return
          addPlan({ month, text: text.trim(), bucketId })
          setText('')
        }}
        className="mt-3 flex items-center gap-2 rounded-full bg-well py-1.5 pr-1.5 pl-5"
      >
        <input
          value={text}
          maxLength={100}
          onChange={(e) => setText(e.target.value)}
          placeholder="An action for this month…"
          aria-label="New plan item"
          className="hand min-w-0 flex-1 bg-transparent placeholder:text-[#b9b9c4]"
        />
        <BucketPicker up value={bucketId} onChange={setBucketId} />
        <button type="submit" aria-label="Add to plan" disabled={!text.trim()} className="grid h-9 w-9 shrink-0 place-items-center rounded-full b-fill disabled:opacity-40">
          <Plus size={18} strokeWidth={2.6} />
        </button>
      </form>
    </section>
  )
}

// ── Habits: three rings ────────────────────────────────────

type HabitDraft = { id?: string; name: string; letter: string; color: string }

function Habits({ month, habits }: { month: string; habits: Habit[] }) {
  const [draft, setDraft] = useState<HabitDraft | null>(null)
  const [limitNote, setLimitNote] = useState(false)
  const full = habits.length >= HABIT_LIMIT
  const isCurrent = month === monthKey(today())

  const startNew = () => {
    if (full) return setLimitNote(true)
    const used = new Set(habits.map((h) => h.color))
    setDraft({ name: '', letter: '', color: PALETTE.find((p) => !used.has(p.hex))?.hex ?? ACCENT })
  }

  return (
    <section>
      <SectionTitle hint={`${habits.length} of ${HABIT_LIMIT}`}>Habits</SectionTitle>
      <div className="grid grid-cols-3 gap-3 pb-3">
        {habits.map((h) => (
          <HabitRingCard
            key={h.id}
            habit={h}
            date={isCurrent ? today() : undefined}
            onMenu={() => setDraft({ id: h.id, name: h.name, letter: h.letter, color: h.color })}
          />
        ))}
        {!full && (
          <button
            onClick={startNew}
            className="grid min-h-[170px] place-items-center rounded-[28px] border-[2.5px] border-dashed border-[#d5d5dc] text-mute transition hover:border-mute hover:text-ink"
          >
            <span className="flex flex-col items-center gap-1.5 text-xs font-bold">
              <Plus size={20} /> Add habit
            </span>
          </button>
        )}
      </div>
      {full && (
        <button onClick={startNew} className="mt-1 mb-1 text-xs font-bold text-mute underline-offset-2 hover:underline">
          + Add another habit
        </button>
      )}
      {limitNote && (
        <div style={bstyle(ACCENT)} className="mt-2 rounded-2xl b-soft p-4">
          <p className="text-[13px] font-bold b-text">Three is the limit, on purpose.</p>
          <p className="mt-1 text-[13px] text-ink/75">
            Small habits stick when there are few of them. A fourth usually dilutes the other three. Finish this cycle, or swap one out by editing it.
          </p>
          <button onClick={() => setLimitNote(false)} className="mt-2 text-xs font-bold b-text">
            Got it
          </button>
        </div>
      )}

      <Modal open={!!draft} onClose={() => setDraft(null)} title={draft?.id ? 'Edit habit' : 'New habit'}>
        {draft && <HabitForm key={draft.id ?? 'new'} initial={draft} month={month} onClose={() => setDraft(null)} />}
      </Modal>
    </section>
  )
}

function HabitForm({ initial, month, onClose }: { initial: HabitDraft; month: string; onClose: () => void }) {
  const [d, setD] = useState(initial)
  const { addHabit, updateHabit, deleteHabit } = useStore.getState()
  const letter = (d.letter || d.name.trim()[0] || '').toUpperCase()
  const save = () => {
    const name = d.name.trim()
    if (!name) return
    if (d.id) updateHabit(d.id, { name, letter, color: d.color })
    else addHabit({ month, name, letter, color: d.color })
    onClose()
  }
  return (
    <form
      style={bstyle(d.color)}
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
      className="space-y-4"
    >
      <div className="flex gap-2">
        <input
          autoFocus
          value={d.name}
          maxLength={32}
          onChange={(e) => setD({ ...d, name: e.target.value })}
          placeholder="Something small, like 'Stretch for two minutes'"
          aria-label="Habit name"
          className="hand min-w-0 flex-1 rounded-2xl bg-well px-4 py-2.5 placeholder:text-[#b9b9c4]"
        />
        <input
          value={letter}
          maxLength={1}
          onChange={(e) => setD({ ...d, letter: e.target.value })}
          aria-label="Column letter"
          title="Single-letter column label"
          className="w-12 rounded-2xl b-fill text-center text-lg font-extrabold"
        />
      </div>
      <ColorPicker value={d.color} onChange={(color) => setD({ ...d, color })} />
      <div className="flex justify-between gap-2">
        {d.id ? (
          <Btn
            variant="danger"
            onClick={() => {
              deleteHabit(d.id!)
              onClose()
            }}
          >
            <Trash2 size={15} /> Remove
          </Btn>
        ) : (
          <span />
        )}
        <Btn type="submit" disabled={!d.name.trim()}>
          {d.id ? 'Save' : 'Add habit'}
        </Btn>
      </div>
    </form>
  )
}
