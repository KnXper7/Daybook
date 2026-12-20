import { ArrowRight, ChartNoAxesColumn, ChevronDown, ChevronLeft, ChevronRight, Crosshair, Star, X } from 'lucide-react'
import { useMemo, useState, type CSSProperties } from 'react'
import Composer from '../components/Composer'
import EntryRow from '../components/EntryRow'
import HabitRingCard from '../components/HabitRingCard'
import { Checkbox, FloatBadge, IconBtn, Pill, SectionTitle } from '../components/ui'
import { ACCENT, bstyle } from '../lib/colors'
import { addDays, fmt, monthKey, today } from '../lib/dates'
import { useStore, useUI } from '../lib/store'
import type { Entry } from '../lib/types'

export default function DailyLog() {
  const date = useUI((s) => s.date)
  const setUI = useUI((s) => s.set)
  const entries = useStore((s) => s.entries)
  const buckets = useStore((s) => s.buckets)
  const habits = useStore((s) => s.habits)
  const isToday = date === today()

  const day = useMemo(() => entries.filter((e) => e.date === date).sort((a, b) => a.createdAt - b.createdAt), [entries, date])
  const top = useMemo(
    () => [1, 2, 3].map((p) => day.find((e) => e.priority === p && e.type === 'action' && !e.status)),
    [day],
  )
  const monthHabits = habits.filter((h) => h.month === monthKey(date))
  const colorOf = (e?: Entry) => buckets.find((b) => b.id === e?.bucketId)?.color
  const actions = day.filter((e) => e.type === 'action' && !e.status)
  const doneCount = actions.filter((e) => e.done).length

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold text-mute">{isToday ? 'Today' : fmt(date, { year: 'numeric' })}</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {fmt(date, { weekday: 'long' })}
            <span className="font-semibold text-mute">, {fmt(date, { month: 'long', day: 'numeric' })}</span>
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <button onClick={() => setUI({ focus: true })} title="Focus mode (⌘.)" className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-bold shadow-pill hover:bg-well">
            <Crosshair size={16} strokeWidth={2.3} /> Focus
          </button>
          <button onClick={() => setUI({ modal: 'review' })} className="inline-flex h-11 items-center gap-2 rounded-full bg-white px-4 text-[13px] font-bold shadow-pill hover:bg-well">
            <ChartNoAxesColumn size={16} strokeWidth={2.3} /> Review
          </button>
        <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-pill">
          <IconBtn label="Previous day" onClick={() => setUI({ date: addDays(date, -1) })}>
            <ChevronLeft size={18} />
          </IconBtn>
          <button
            onClick={() => setUI({ date: today() })}
            disabled={isToday}
            className="h-9 rounded-full px-3 text-[13px] font-bold disabled:text-mute"
          >
            Today
          </button>
          <IconBtn label="Next day" onClick={() => setUI({ date: addDays(date, 1) })}>
            <ChevronRight size={18} />
          </IconBtn>
        </div>
        </div>
      </header>

      <div className="grid grid-cols-[minmax(0,1fr)] gap-6 min-[1180px]:grid-cols-[minmax(0,1fr)_310px]">
        <div className="space-y-6">
          {isToday && <ReviewDrawer date={date} />}

          {/* The one thing */}
          <div className="relative card p-2.5" style={bstyle(colorOf(top[0]) ?? ACCENT)}>
            <div className="rounded-[20px] b-fill px-6 pt-5 pb-7">
              <p className="mb-2 flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase opacity-85">
                <Star size={13} strokeWidth={2.6} /> The one thing
              </p>
              {top[0] ? (
                <div className="flex items-center gap-3">
                  <FocusCheck entry={top[0]} />
                  <p className={`hand !text-[2rem] ${top[0].done ? 'line-through opacity-70' : ''}`}>{top[0].text}</p>
                </div>
              ) : (
                <p className="hand opacity-90">What single action would make today a success? Flag it below.</p>
              )}
            </div>
            <FloatBadge className="-top-2 -left-1 !h-8 !px-3 !text-sm">1</FloatBadge>
            <FloatBadge className="right-7 -bottom-1">
              {top[0] ? (buckets.find((b) => b.id === top[0]!.bucketId)?.name ?? 'No bucket') : 'Everything else is a bonus'}
            </FloatBadge>
          </div>

          {/* The stream */}
          <section className="card p-5">
            <SectionTitle hint={actions.length ? `${doneCount} of ${actions.length} actions done` : undefined}>Daily log</SectionTitle>
            {day.length === 0 ? (
              <p className="px-2 py-6 text-center text-sm text-mute">
                A blank page. Log an action, an event, a thought or a feeling, one sentence at a time.
              </p>
            ) : (
              <div className="mb-4 space-y-1">
                {day.map((e) => (
                  <EntryRow key={e.id} entry={e} />
                ))}
              </div>
            )}
            <div className="mt-4 border-t border-line pt-4">
              <Composer date={date} />
            </div>
          </section>
        </div>

        <aside className="space-y-6">
          <section className="card p-5">
            <SectionTitle hint="Flag actions to rank">Top 3</SectionTitle>
            <div className="space-y-2.5">
              {top.map((e, i) => (
                <div key={i} style={bstyle(colorOf(e) ?? (e ? undefined : '#D5D5DC'))} className="relative rounded-2xl b-soft py-2.5 pr-3 pl-9">
                  <span className="absolute top-1/2 -left-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full b-fill text-xs font-extrabold shadow-pill ring-[2.5px] ring-white">
                    {i + 1}
                  </span>
                  {e ? (
                    <p className={`hand-sm ${e.done ? 'text-mute line-through' : ''}`}>{e.text}</p>
                  ) : (
                    <p className="text-xs font-medium text-mute">{i === 0 ? 'Your must-do' : 'Open'}</p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <WaitingOn />

          <section>
            <SectionTitle hint={monthHabits.length ? 'Tap a ring to tick today' : undefined}>Habits</SectionTitle>
            {monthHabits.length === 0 ? (
              <div className="card p-5 text-center">
                <p className="mb-3 text-sm text-mute">Up to three small habits live beside your Monthly Log.</p>
                <Pill color={ACCENT} onClick={() => setUI({ view: 'monthly', month: monthKey(date) })}>
                  Set up habits <ArrowRight size={13} />
                </Pill>
              </div>
            ) : (
              <div className="grid grid-cols-3 gap-2.5 pb-3">
                {monthHabits.map((h) => (
                  <HabitRingCard compact key={h.id} habit={h} date={date} onMenu={() => setUI({ view: 'monthly', month: h.month })} />
                ))}
              </div>
            )}
          </section>
        </aside>
      </div>
    </div>
  )
}

/** Everything handed to someone else that hasn't come back yet, across all days. */
function WaitingOn() {
  const entries = useStore((s) => s.entries)
  const buckets = useStore((s) => s.buckets)
  const updateEntry = useStore((s) => s.updateEntry)
  const goToDay = useUI((s) => s.goToDay)
  const waiting = useMemo(() => entries.filter((e) => e.type === 'action' && e.delegatedTo && !e.done && !e.status).sort((a, b) => a.date.localeCompare(b.date)), [entries])
  if (!waiting.length) return null
  return (
    <section className="card p-5">
      <SectionTitle hint="Delegated, not done">Waiting on</SectionTitle>
      <ul className="space-y-2">
        {waiting.map((e) => (
          <li key={e.id} style={bstyle(buckets.find((b) => b.id === e.bucketId)?.color)} className="flex items-start gap-2.5">
            <span className="mt-0.5">
              <Checkbox size={22} checked={false} onChange={() => updateEntry(e.id, { done: true })} label={`Mark "${e.text}" done`} />
            </span>
            <div className="min-w-0 flex-1">
              <p className="hand-sm">{e.text}</p>
              <p className="text-[11px] font-semibold text-mute">
                <span className="b-text">→ {e.delegatedTo}</span> ·{' '}
                <button onClick={() => goToDay(e.date)} className="hover:underline">
                  {fmt(e.date, { month: 'short', day: 'numeric' })}
                </button>
              </p>
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}

function FocusCheck({ entry }: { entry: Entry }) {
  const updateEntry = useStore((s) => s.updateEntry)
  // White-on-colour variant of the checkbox.
  return (
    <span style={{ '--b': '#fff', '--b-on': 'var(--focus)' } as CSSProperties} className="[--focus:#26262e]">
      <Checkbox round size={30} checked={!!entry.done} onChange={(done) => updateEntry(entry.id, { done })} />
    </span>
  )
}

/** Intentional friction: nothing rolls over on its own. Each open action is migrated or dropped by hand. */
function ReviewDrawer({ date }: { date: string }) {
  const entries = useStore((s) => s.entries)
  const buckets = useStore((s) => s.buckets)
  const { migrateEntry, dropEntry } = useStore.getState()
  const [open, setOpen] = useState(false)

  const { from, open: pending } = useMemo(() => {
    const open = entries.filter((e) => e.type === 'action' && !e.done && !e.status && !e.delegatedTo && e.date < date)
    const from = open.reduce((max, e) => (e.date > max ? e.date : max), '')
    return { from, open: open.filter((e) => e.date === from) }
  }, [entries, date])

  if (!pending.length) return null
  const label = from === addDays(date, -1) ? 'Review yesterday' : `Review ${fmt(from, { weekday: 'long', month: 'short', day: 'numeric' })}`

  return (
    <div style={bstyle('#3A3A46')} className="rounded-[28px] b-fill p-2.5 shadow-soft">
      <button
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex h-12 w-full items-center justify-between rounded-full bg-white pr-2 pl-5 text-ink"
      >
        <span className="text-[13px] font-bold">{label}</span>
        <span className="flex items-center gap-2">
          <span className="text-xs font-semibold text-mute">
            {pending.length} unfinished {pending.length === 1 ? 'action' : 'actions'}
          </span>
          <span className="grid h-8 w-8 place-items-center rounded-full bg-well">
            <ChevronDown size={16} strokeWidth={2.6} className={`transition-transform ${open ? 'rotate-180' : ''}`} />
          </span>
        </span>
      </button>
      {open && (
        <div className="px-3 pt-4 pb-2">
          <p className="mb-3 text-xs font-medium opacity-70">Nothing carries over by itself. Bring forward only what still matters, and let the rest go.</p>
          <ul className="space-y-2">
            {pending.map((e) => {
              const b = buckets.find((x) => x.id === e.bucketId)
              return (
                <li key={e.id} className="flex flex-wrap items-center gap-2.5">
                  <span style={bstyle(b?.color)} className="h-2.5 w-2.5 shrink-0 rounded-full b-fill" title={b?.name} />
                  <span className="hand min-w-0 flex-1">{e.text}</span>
                  <button
                    onClick={() => migrateEntry(e.id, date)}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-white px-3.5 text-xs font-bold text-ink"
                  >
                    Migrate <ArrowRight size={13} strokeWidth={2.6} />
                  </button>
                  <button
                    onClick={() => dropEntry(e.id)}
                    className="inline-flex h-8 items-center gap-1 rounded-full bg-white/15 px-3 text-xs font-bold hover:bg-white/25"
                  >
                    <X size={13} strokeWidth={2.6} /> Drop
                  </button>
                </li>
              )
            })}
          </ul>
        </div>
      )}
    </div>
  )
}
