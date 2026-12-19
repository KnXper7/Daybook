import { Search, X } from 'lucide-react'
import { useMemo, useState } from 'react'
import { Signifier } from '../components/EntryRow'
import { Pill } from '../components/ui'
import { ACCENT, bstyle, moodOf } from '../lib/colors'
import { fmt, monthKey } from '../lib/dates'
import { useStore, useUI } from '../lib/store'
import type { Entry } from '../lib/types'

type Kind = Entry['type'] | 'timeline' | 'plan'
interface Hit {
  key: string
  date: string
  kind: Kind
  text: string
  bucketId?: string
  entry?: Entry
}

const KINDS: { value: Kind | 'all'; label: string }[] = [
  { value: 'all', label: 'Everything' },
  { value: 'action', label: 'Actions' },
  { value: 'event', label: 'Events' },
  { value: 'note', label: 'Notes' },
  { value: 'mood', label: 'Moods' },
  { value: 'timeline', label: 'Timeline' },
  { value: 'plan', label: 'Monthly plan' },
]

const LIMIT = 150

export default function IndexView() {
  const query = useUI((s) => s.query)
  const setUI = useUI((s) => s.set)
  const goToDay = useUI((s) => s.goToDay)
  const { entries, timeline, monthPlan, buckets } = useStore()
  const [kind, setKind] = useState<Kind | 'all'>('all')
  const [bucket, setBucket] = useState<string>()

  const hits = useMemo(() => {
    const all: Hit[] = [
      ...entries.map((e) => ({ key: e.id, date: e.date, kind: e.type as Kind, text: e.text, bucketId: e.bucketId, entry: e })),
      ...Object.entries(timeline).map(([date, text]) => ({ key: 't' + date, date, kind: 'timeline' as Kind, text })),
      ...monthPlan.map((p) => ({ key: p.id, date: `${p.month}-01`, kind: 'plan' as Kind, text: p.text, bucketId: p.bucketId })),
    ]
    const q = query.trim().toLowerCase()
    return all
      .filter((h) => (kind === 'all' || h.kind === kind) && (!bucket || h.bucketId === bucket) && (!q || h.text.toLowerCase().includes(q)))
      .sort((a, b) => b.date.localeCompare(a.date))
  }, [entries, timeline, monthPlan, query, kind, bucket])

  const groups = useMemo(() => {
    const m = new Map<string, Hit[]>()
    for (const h of hits.slice(0, LIMIT)) m.set(h.date, [...(m.get(h.date) ?? []), h])
    return [...m]
  }, [hits])

  const open = (h: Hit) => (h.kind === 'timeline' || h.kind === 'plan' ? setUI({ view: 'monthly', month: monthKey(h.date) }) : goToDay(h.date))
  const colorOf = (h: Hit) => buckets.find((b) => b.id === h.bucketId)?.color ?? (h.kind === 'mood' ? moodOf(h.entry?.mood).color : undefined)

  return (
    <div className="mx-auto max-w-3xl">
      <header className="mb-6">
        <p className="text-[13px] font-semibold text-mute">Index</p>
        <h1 className="text-3xl font-extrabold tracking-tight">Find anything you've logged</h1>
      </header>

      <div className="mb-4 card p-2.5" style={bstyle(ACCENT)}>
        <label className="flex h-12 items-center gap-3 rounded-full bg-well px-5">
          <Search size={18} className="text-mute" />
          <input
            autoFocus
            value={query}
            onChange={(e) => setUI({ query: e.target.value })}
            placeholder="Search actions, events, notes, moods…"
            aria-label="Search the index"
            className="min-w-0 flex-1 bg-transparent text-[15px] font-medium placeholder:text-mute"
          />
          {query && (
            <button onClick={() => setUI({ query: '' })} aria-label="Clear search" className="grid h-7 w-7 place-items-center rounded-full text-mute hover:bg-white">
              <X size={15} />
            </button>
          )}
        </label>
      </div>

      <div className="mb-2 flex flex-wrap gap-1.5">
        {KINDS.map((k) => (
          <Pill key={k.value} color={kind === k.value ? '#3A3A46' : undefined} solid={kind === k.value} onClick={() => setKind(k.value)}>
            {k.label}
          </Pill>
        ))}
      </div>
      {buckets.length > 0 && (
        <div className="mb-6 flex flex-wrap gap-1.5">
          {buckets.map((b) => (
            <Pill key={b.id} color={b.color} solid={bucket === b.id} onClick={() => setBucket(bucket === b.id ? undefined : b.id)}>
              {b.name}
            </Pill>
          ))}
        </div>
      )}

      {hits.length === 0 ? (
        <div className="card p-10 text-center text-sm text-mute">{query || kind !== 'all' || bucket ? 'Nothing matches that yet.' : 'Your journal is empty. Entries will show up here as you log them.'}</div>
      ) : (
        <div className="space-y-4">
          <p className="px-1 text-xs font-semibold text-mute">
            {hits.length} {hits.length === 1 ? 'entry' : 'entries'}
            {hits.length > LIMIT && `, showing the latest ${LIMIT}`}
          </p>
          {groups.map(([date, list]) => (
            <section key={date} className="card p-4">
              <h2 className="mb-1 px-2 text-xs font-bold tracking-wide text-mute uppercase">{fmt(date, { weekday: 'short', month: 'long', day: 'numeric', year: 'numeric' })}</h2>
              {list.map((h) => (
                <div
                  key={h.key}
                  role="button"
                  tabIndex={0}
                  onClick={() => open(h)}
                  onKeyDown={(ev) => ev.key === 'Enter' && open(h)}
                  style={bstyle(colorOf(h))}
                  className="flex min-h-10 w-full cursor-pointer items-center gap-2.5 rounded-2xl px-2 text-left hover:b-soft"
                >
                  <span className="pointer-events-none flex">
                    {h.entry ? (
                      <Signifier entry={h.entry} />
                    ) : (
                      <span className="grid h-[26px] w-[26px] place-items-center text-[10px] font-extrabold text-mute">{h.kind === 'plan' ? 'MO' : '1L'}</span>
                    )}
                  </span>
                  <span className={`hand min-w-0 flex-1 truncate ${h.entry?.done || h.entry?.status ? 'text-mute line-through' : ''}`}>{h.text}</span>
                  {h.kind === 'timeline' && <span className="text-[11px] font-semibold text-mute">timeline</span>}
                  {h.kind === 'plan' && <span className="text-[11px] font-semibold text-mute">monthly plan</span>}
                  {h.bucketId && <Pill color={colorOf(h)}>{buckets.find((b) => b.id === h.bucketId)?.name}</Pill>}
                </div>
              ))}
            </section>
          ))}
        </div>
      )}
    </div>
  )
}
