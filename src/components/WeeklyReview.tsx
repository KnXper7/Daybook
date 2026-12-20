import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useMemo, useState } from 'react'
import { bstyle, moodOf, NEUTRAL } from '../lib/colors'
import { addDays, fmt, startOfWeek, toMinutes, today } from '../lib/dates'
import { useStore, useUI } from '../lib/store'
import { IconBtn } from './ui'

/** A one-screen scorecard for the week: what got done, where attention went, what is still waiting. */
export default function WeeklyReview() {
  const { entries, buckets, timeline } = useStore()
  const goToDay = useUI((s) => s.goToDay)
  const setUI = useUI((s) => s.set)
  const [start, setStart] = useState(startOfWeek(today()))
  const end = addDays(start, 6)

  const r = useMemo(() => {
    const week = entries.filter((e) => e.date >= start && e.date <= end)
    const actions = week.filter((e) => e.type === 'action')
    const live = actions.filter((e) => !e.status)
    const ones = live.filter((e) => e.priority === 1)

    const rows = [...buckets, { id: undefined as string | undefined, name: 'No bucket', color: NEUTRAL }]
      .map((b) => ({
        ...b,
        done: live.filter((e) => e.done && e.bucketId === b.id).length,
        minutes: week
          .filter((e) => e.type === 'event' && e.start && e.end && e.bucketId === b.id)
          .reduce((sum, e) => sum + Math.max(0, toMinutes(e.end!) - toMinutes(e.start!)), 0),
      }))
      .filter((b) => b.done || b.minutes)

    return {
      done: live.filter((e) => e.done).length,
      open: live.filter((e) => !e.done).length,
      migrated: actions.filter((e) => e.status === 'migrated').length,
      dropped: actions.filter((e) => e.status === 'dropped').length,
      onesSet: ones.length,
      onesDone: ones.filter((e) => e.done).length,
      rows,
      maxDone: Math.max(1, ...rows.map((b) => b.done)),
      maxMin: Math.max(1, ...rows.map((b) => b.minutes)),
      waiting: live.filter((e) => e.delegatedTo && !e.done),
      moods: week.filter((e) => e.type === 'mood'),
      lines: Array.from({ length: 7 }, (_, i) => addDays(start, i)).filter((d) => timeline[d]),
    }
  }, [entries, buckets, timeline, start, end])

  const open = (date: string) => {
    setUI({ modal: null })
    goToDay(date)
  }
  const Stat = ({ n, label }: { n: number | string; label: string }) => (
    <div className="rounded-[20px] bg-well px-3 py-3 text-center">
      <p className="text-2xl font-extrabold tracking-tight">{n}</p>
      <p className="text-[11px] font-semibold text-mute">{label}</p>
    </div>
  )
  const hours = (m: number) => (m ? `${Math.round((m / 60) * 10) / 10}h` : '')

  return (
    <div className="space-y-5">
      <div className="flex items-center justify-between">
        <p className="text-sm font-bold">
          {fmt(start, { month: 'short', day: 'numeric' })} – {fmt(end, { month: 'short', day: 'numeric' })}
        </p>
        <div className="flex items-center rounded-full bg-well p-0.5">
          <IconBtn label="Previous week" onClick={() => setStart(addDays(start, -7))}>
            <ChevronLeft size={16} />
          </IconBtn>
          <IconBtn label="Next week" onClick={() => setStart(addDays(start, 7))}>
            <ChevronRight size={16} />
          </IconBtn>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-2">
        <Stat n={r.done} label="Done" />
        <Stat n={r.open} label="Still open" />
        <Stat n={r.migrated} label="Migrated" />
        <Stat n={r.dropped} label="Dropped" />
      </div>

      <p className="rounded-[20px] bg-well px-4 py-3 text-[13px]">
        {r.onesSet ? (
          <>
            Your <b>one thing</b> landed on <b>{r.onesDone}</b> of <b>{r.onesSet}</b> {r.onesSet === 1 ? 'day' : 'days'} it was set.
          </>
        ) : (
          <>
            No <b>one thing</b> was set this week. Flag an action as #1 each morning.
          </>
        )}
      </p>

      <section>
        <h3 className="mb-2 text-[11px] font-bold tracking-wide text-mute uppercase">Where attention went</h3>
        {r.rows.length === 0 ? (
          <p className="text-[13px] text-mute">Nothing finished or scheduled this week.</p>
        ) : (
          <div className="space-y-2.5">
            {r.rows.map((b) => (
              <div key={b.id ?? 'none'} style={bstyle(b.color)} className="grid grid-cols-[84px_1fr] items-center gap-3">
                <span className="truncate text-xs font-bold b-text">{b.name}</span>
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 rounded-full b-fill" style={{ width: `${(b.done / r.maxDone) * 70}%`, minWidth: b.done ? 8 : 0 }} />
                    <span className="text-[11px] font-semibold text-mute">{b.done} done</span>
                  </div>
                  {b.minutes > 0 && (
                    <div className="flex items-center gap-2">
                      <span className="h-2.5 rounded-full b-soft ring-1 ring-[var(--b)] ring-inset" style={{ width: `${(b.minutes / r.maxMin) * 70}%`, minWidth: 8 }} />
                      <span className="text-[11px] font-semibold text-mute">{hours(b.minutes)} blocked</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>

      {r.waiting.length > 0 && (
        <section>
          <h3 className="mb-2 text-[11px] font-bold tracking-wide text-mute uppercase">Still waiting on</h3>
          <ul className="space-y-1">
            {r.waiting.map((e) => (
              <li key={e.id}>
                <button onClick={() => open(e.date)} className="flex w-full items-center gap-2 rounded-2xl px-2 py-1 text-left hover:bg-well">
                  <span className="shrink-0 rounded-full bg-well px-2.5 py-0.5 text-[11px] font-bold">→ {e.delegatedTo}</span>
                  <span className="hand-sm min-w-0 flex-1 truncate">{e.text}</span>
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {r.moods.length > 0 && (
        <section>
          <h3 className="mb-2 text-[11px] font-bold tracking-wide text-mute uppercase">How it felt</h3>
          <div className="flex flex-wrap gap-1.5">
            {r.moods.map((e) => (
              <span key={e.id} title={`${fmt(e.date, { weekday: 'short' })}: ${e.text}`} style={bstyle(moodOf(e.mood).color)} className="grid h-9 w-9 place-items-center rounded-full b-soft text-lg">
                {moodOf(e.mood).emoji}
              </span>
            ))}
          </div>
        </section>
      )}

      {r.lines.length > 0 && (
        <section>
          <h3 className="mb-2 text-[11px] font-bold tracking-wide text-mute uppercase">What actually happened</h3>
          <ul className="space-y-0.5">
            {r.lines.map((d) => (
              <li key={d} className="flex items-baseline gap-3">
                <span className="w-8 shrink-0 text-[11px] font-bold text-mute">{fmt(d, { weekday: 'short' })}</span>
                <span className="hand-sm">{timeline[d]}</span>
              </li>
            ))}
          </ul>
        </section>
      )}
    </div>
  )
}
