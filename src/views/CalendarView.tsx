import { ChevronLeft, ChevronRight, Plus, Trash2 } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Btn, BucketPicker, IconBtn, Modal, Segmented } from '../components/ui'
import { ACCENT, bstyle } from '../lib/colors'
import { addDays, addMonths, dayOf, fmt, fmtTime, fromMinutes, monthKey, pad, startOfWeek, toMinutes, today, WEEK_LETTERS } from '../lib/dates'
import { useStore, useUI } from '../lib/store'
import type { Entry } from '../lib/types'

const FIRST_HOUR = 6
const LAST_HOUR = 22
const ROW = 46

type Draft = { id?: string; text: string; date: string; start: string; end: string; bucketId?: string }

export default function CalendarView() {
  const [mode, setMode] = useState<'week' | 'month'>('week')
  const [anchor, setAnchor] = useState(today())
  const [draft, setDraft] = useState<Draft | null>(null)
  const entries = useStore((s) => s.entries)
  const buckets = useStore((s) => s.buckets)
  const goToDay = useUI((s) => s.goToDay)
  const t = today()

  const events = useMemo(() => entries.filter((e) => e.type === 'event'), [entries])
  const byDate = useMemo(() => {
    const m: Record<string, Entry[]> = {}
    for (const e of events) (m[e.date] ??= []).push(e)
    for (const k in m) m[k].sort((a, b) => (a.start ?? '').localeCompare(b.start ?? ''))
    return m
  }, [events])
  const colorOf = (e: Entry) => buckets.find((b) => b.id === e.bucketId)?.color

  const step = (n: number) => setAnchor(mode === 'week' ? addDays(anchor, 7 * n) : `${addMonths(monthKey(anchor), n)}-01`)
  const newEvent = (date: string, hour?: number) =>
    setDraft({ text: '', date, start: hour === undefined ? '' : `${pad(hour)}:00`, end: hour === undefined ? '' : `${pad(hour + 1)}:00` })
  const edit = (e: Entry) => setDraft({ id: e.id, text: e.text, date: e.date, start: e.start ?? '', end: e.end ?? '', bucketId: e.bucketId })

  const weekStart = startOfWeek(anchor)
  const week = Array.from({ length: 7 }, (_, i) => addDays(weekStart, i))
  const title =
    mode === 'month'
      ? fmt(anchor, { month: 'long', year: 'numeric' })
      : `${fmt(week[0], { month: 'short', day: 'numeric' })} – ${fmt(week[6], { month: 'short', day: 'numeric', year: 'numeric' })}`

  return (
    <div className="mx-auto max-w-6xl">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[13px] font-semibold text-mute">Calendar</p>
          <h1 className="text-3xl font-extrabold tracking-tight">{title}</h1>
        </div>
        <div className="flex flex-wrap items-center gap-3">
          <Segmented
            value={mode}
            onChange={setMode}
            options={[
              { value: 'week', label: 'Week' },
              { value: 'month', label: 'Month' },
            ]}
          />
          <div className="flex items-center gap-1 rounded-full bg-white p-1 shadow-pill">
            <IconBtn label="Previous" onClick={() => step(-1)}>
              <ChevronLeft size={18} />
            </IconBtn>
            <button onClick={() => setAnchor(t)} className="h-9 rounded-full px-3 text-[13px] font-bold">
              Today
            </button>
            <IconBtn label="Next" onClick={() => step(1)}>
              <ChevronRight size={18} />
            </IconBtn>
          </div>
          <span style={bstyle(ACCENT)}>
            <Btn onClick={() => newEvent(anchor, 9)}>
              <Plus size={16} strokeWidth={2.6} /> Event
            </Btn>
          </span>
        </div>
      </header>

      {mode === 'week' ? (
        <div className="card overflow-x-auto p-4">
          <div className="min-w-[720px]">
            {/* day headers + all-day row */}
            <div className="grid grid-cols-[48px_repeat(7,minmax(0,1fr))] gap-x-1.5">
              <div />
              {week.map((d) => (
                <div key={d} className="pb-2 text-center">
                  <button onClick={() => goToDay(d)} title="Open daily log" className="group inline-flex flex-col items-center">
                    <span className="text-[11px] font-bold tracking-wide text-mute uppercase">{fmt(d, { weekday: 'short' })}</span>
                    <span
                      style={bstyle(ACCENT)}
                      className={`mt-1 grid h-9 w-9 place-items-center rounded-full text-sm font-bold ${d === t ? 'b-fill' : 'group-hover:bg-well'}`}
                    >
                      {dayOf(d)}
                    </span>
                  </button>
                  <div className="mt-1 space-y-1">
                    {(byDate[d] ?? [])
                      .filter((e) => !e.start)
                      .map((e) => (
                        <button
                          key={e.id}
                          onClick={() => edit(e)}
                          style={bstyle(colorOf(e))}
                          className="hand-sm block w-full truncate rounded-full b-soft px-2.5 py-0.5 text-left b-text"
                        >
                          {e.text}
                        </button>
                      ))}
                  </div>
                </div>
              ))}
            </div>
            {/* time grid */}
            <div className="grid grid-cols-[48px_repeat(7,minmax(0,1fr))] gap-x-1.5 border-t border-line pt-2">
              <div>
                {Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => (
                  <div key={i} style={{ height: ROW }} className="pr-2 text-right text-[11px] leading-none font-semibold text-mute">
                    {fmtTime(`${pad(FIRST_HOUR + i)}:00`)}
                  </div>
                ))}
              </div>
              {week.map((d) => (
                <div key={d} className={`relative rounded-2xl ${d === t ? 'bg-[#f7f5ff]' : 'bg-well/60'}`}>
                  {Array.from({ length: LAST_HOUR - FIRST_HOUR }, (_, i) => (
                    <button
                      key={i}
                      onClick={() => newEvent(d, FIRST_HOUR + i)}
                      aria-label={`Add event ${fmt(d, { weekday: 'long' })} at ${fmtTime(`${pad(FIRST_HOUR + i)}:00`)}`}
                      style={{ height: ROW }}
                      className={`block w-full rounded-xl hover:bg-white/90 ${i ? 'border-t border-white' : ''}`}
                    />
                  ))}
                  {layout((byDate[d] ?? []).filter((e) => e.start)).map(({ e, top, height, col }) => (
                    <button
                      key={e.id}
                      onClick={() => edit(e)}
                      style={{ ...bstyle(colorOf(e)), top, height, left: 3 + col * 14, right: 3 }}
                      className="absolute overflow-hidden rounded-[14px] b-fill px-2.5 py-1 text-left shadow-pill ring-2 ring-white"
                    >
                      <span className="hand-sm block truncate leading-tight">{e.text}</span>
                      {height > 44 && (
                        <span className="block text-[10px] font-semibold opacity-85">
                          {fmtTime(e.start)}
                          {e.end ? `–${fmtTime(e.end)}` : ''}
                        </span>
                      )}
                    </button>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <MonthGrid anchor={anchor} byDate={byDate} colorOf={colorOf} onNew={newEvent} onEdit={edit} />
      )}

      <EventModal draft={draft} onClose={() => setDraft(null)} />
    </div>
  )
}

/** Position timed events; overlapping ones are nudged right so both stay visible. */
function layout(list: Entry[]) {
  const placed: { e: Entry; top: number; height: number; col: number; s: number; end: number }[] = []
  for (const e of list) {
    const s = toMinutes(e.start!)
    const end = e.end ? Math.max(toMinutes(e.end), s + 30) : s + 60
    const clampS = Math.max(s, FIRST_HOUR * 60)
    const clampE = Math.min(end, LAST_HOUR * 60)
    if (clampE <= clampS) continue
    const col = placed.filter((p) => p.s < end && p.end > s).length
    placed.push({ e, s, end, col, top: ((clampS - FIRST_HOUR * 60) / 60) * ROW + 1, height: Math.max(((clampE - clampS) / 60) * ROW - 3, 24) })
  }
  return placed
}

function MonthGrid({
  anchor,
  byDate,
  colorOf,
  onNew,
  onEdit,
}: {
  anchor: string
  byDate: Record<string, Entry[]>
  colorOf: (e: Entry) => string | undefined
  onNew: (date: string) => void
  onEdit: (e: Entry) => void
}) {
  const goToDay = useUI((s) => s.goToDay)
  const mk = monthKey(anchor)
  const first = startOfWeek(`${mk}-01`)
  const cells = Array.from({ length: 42 }, (_, i) => addDays(first, i))
  const rows = monthKey(cells[35]) === mk ? 6 : 5
  const t = today()
  return (
    <div className="card p-4">
      <div className="mb-2 grid grid-cols-7 gap-1.5">
        {WEEK_LETTERS.map((l, i) => (
          <div key={i} className="text-center text-[11px] font-bold tracking-wide text-mute">
            {l}
          </div>
        ))}
      </div>
      <div className="grid grid-cols-7 gap-1.5">
        {cells.slice(0, rows * 7).map((d) => {
          const list = byDate[d] ?? []
          const inMonth = monthKey(d) === mk
          return (
            <div
              key={d}
              onClick={() => onNew(d)}
              className={`min-h-[104px] cursor-pointer rounded-2xl p-1.5 transition-colors hover:bg-well ${inMonth ? 'bg-well/60' : 'opacity-45'}`}
            >
              <button
                onClick={(ev) => {
                  ev.stopPropagation()
                  goToDay(d)
                }}
                title="Open daily log"
                style={bstyle(ACCENT)}
                className={`mb-1 grid h-7 w-7 place-items-center rounded-full text-xs font-bold ${d === t ? 'b-fill' : 'hover:bg-white'}`}
              >
                {dayOf(d)}
              </button>
              <div className="space-y-1">
                {list.slice(0, 3).map((e) => (
                  <button
                    key={e.id}
                    onClick={(ev) => {
                      ev.stopPropagation()
                      onEdit(e)
                    }}
                    style={bstyle(colorOf(e))}
                    className="hand-sm block w-full truncate rounded-full b-fill px-2 text-left !text-base"
                  >
                    {e.text}
                  </button>
                ))}
                {list.length > 3 && <p className="px-2 text-[10px] font-bold text-mute">+{list.length - 3} more</p>}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}

function EventModal({ draft, onClose }: { draft: Draft | null; onClose: () => void }) {
  return (
    <Modal open={!!draft} onClose={onClose} title={draft?.id ? 'Edit event' : 'New event'}>
      {draft && <EventForm key={draft.id ?? draft.date + draft.start} initial={draft} onClose={onClose} />}
    </Modal>
  )
}

function EventForm({ initial, onClose }: { initial: Draft; onClose: () => void }) {
  const [d, setD] = useState(initial)
  const { addEntry, updateEntry, deleteEntry } = useStore.getState()
  const color = useStore((s) => s.buckets.find((b) => b.id === d.bucketId)?.color) ?? ACCENT
  const badRange = !!d.start && !!d.end && toMinutes(d.end) <= toMinutes(d.start)

  const save = () => {
    const text = d.text.trim()
    if (!text || badRange) return
    const fields = { text, date: d.date, start: d.start || undefined, end: d.start ? d.end || undefined : undefined, bucketId: d.bucketId }
    if (d.id) updateEntry(d.id, fields)
    else addEntry({ type: 'event', ...fields })
    onClose()
  }
  const field = 'h-10 w-full min-w-0 rounded-full bg-well px-3 text-[13px] font-semibold'
  return (
    <form
      style={bstyle(color)}
      onSubmit={(e) => {
        e.preventDefault()
        save()
      }}
      className="space-y-4"
    >
      <input
        autoFocus
        value={d.text}
        maxLength={80}
        onChange={(e) => setD({ ...d, text: e.target.value })}
        placeholder="What's happening?"
        aria-label="Event"
        className="hand w-full rounded-2xl bg-well px-4 py-2.5 placeholder:text-[#b9b9c4]"
      />
      <div className="grid grid-cols-[minmax(0,1fr)_minmax(0,1fr)] gap-3">
        <label className="col-span-2 block min-w-0 text-xs font-bold text-mute">
          Date
          <input type="date" required value={d.date} onChange={(e) => e.target.value && setD({ ...d, date: e.target.value })} className={`mt-1 ${field}`} />
        </label>
        <label className="block min-w-0 text-xs font-bold text-mute">
          Start
          <input
            type="time"
            value={d.start}
            onChange={(e) => {
              const start = e.target.value
              // Keep the block an hour long unless the user already set an end.
              setD({ ...d, start, end: start && !d.end ? fromMinutes(Math.min(toMinutes(start) + 60, 1439)) : d.end })
            }}
            className={`mt-1 ${field}`}
          />
        </label>
        <label className="block min-w-0 text-xs font-bold text-mute">
          End
          <input type="time" value={d.end} disabled={!d.start} onChange={(e) => setD({ ...d, end: e.target.value })} className={`mt-1 ${field} disabled:opacity-40`} />
        </label>
      </div>
      {badRange && <p className="text-xs font-semibold text-[#d85c5c]">The end time needs to be after the start.</p>}
      <div className="flex items-center justify-between gap-3">
        <BucketPicker up value={d.bucketId} onChange={(bucketId) => setD({ ...d, bucketId })} />
        <div className="flex gap-2">
          {d.id && (
            <Btn
              variant="danger"
              onClick={() => {
                deleteEntry(d.id!)
                onClose()
              }}
            >
              <Trash2 size={15} /> Delete
            </Btn>
          )}
          <Btn type="submit" disabled={!d.text.trim() || badRange}>
            {d.id ? 'Save' : 'Add event'}
          </Btn>
        </div>
      </div>
    </form>
  )
}
