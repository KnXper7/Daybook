import { Pause, Play, RotateCcw, X } from 'lucide-react'
import { useEffect, useMemo, useState } from 'react'
import { ACCENT, bstyle } from '../lib/colors'
import { fmt, today } from '../lib/dates'
import { useStore, useUI } from '../lib/store'
import { Checkbox, Segmented } from './ui'

const BLOCKS = ['25', '50', '90'] as const

/** Distraction-free screen: only today's top 3 and an optional deep-work timer. Esc leaves. */
export default function FocusMode() {
  const open = useUI((s) => s.focus)
  const setUI = useUI((s) => s.set)
  const entries = useStore((s) => s.entries)
  const buckets = useStore((s) => s.buckets)
  const updateEntry = useStore((s) => s.updateEntry)
  const date = today()

  const top = useMemo(
    () => [1, 2, 3].map((p) => entries.find((e) => e.date === date && e.priority === p && e.type === 'action' && !e.status)),
    [entries, date],
  )
  const color = (id?: string) => buckets.find((b) => b.id === id)?.color

  const [block, setBlock] = useState<(typeof BLOCKS)[number]>('50')
  const [left, setLeft] = useState(50 * 60)
  const [running, setRunning] = useState(false)

  useEffect(() => {
    if (!running) return
    const t = setInterval(() => setLeft((s) => (s <= 1 ? (setRunning(false), 0) : s - 1)), 1000)
    return () => clearInterval(t)
  }, [running])

  useEffect(() => {
    if (!open) return
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setUI({ focus: false })
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [open, setUI])

  if (!open) return null
  const pickBlock = (b: (typeof BLOCKS)[number]) => {
    setBlock(b)
    setLeft(Number(b) * 60)
    setRunning(false)
  }
  const mm = String(Math.floor(left / 60)).padStart(2, '0')
  const ss = String(left % 60).padStart(2, '0')
  const one = top[0]

  return (
    <div role="dialog" aria-label="Focus mode" className="titlebar-pad fixed inset-0 z-40 overflow-y-auto bg-canvas" style={bstyle(color(one?.bucketId) ?? ACCENT)}>
      <button
        onClick={() => setUI({ focus: false })}
        className="fixed top-5 right-5 z-10 inline-flex h-10 items-center gap-2 rounded-full bg-white px-4 text-xs font-bold shadow-pill hover:bg-well"
      >
        <X size={15} /> Exit focus <kbd className="text-[10px] text-mute">esc</kbd>
      </button>

      <div className="mx-auto flex min-h-full max-w-2xl flex-col justify-center px-5 py-20">
        <p className="mb-3 text-center text-[13px] font-semibold text-mute">{fmt(date, { weekday: 'long', month: 'long', day: 'numeric' })}</p>

        <div className="relative card p-3">
          <div className="rounded-[22px] b-fill px-8 py-10">
            <p className="mb-3 text-xs font-bold tracking-wide uppercase opacity-85">The one thing</p>
            {one ? (
              <div className="flex items-center gap-4">
                <span style={{ '--b': '#fff', '--b-on': '#26262e' } as React.CSSProperties}>
                  <Checkbox round size={36} checked={!!one.done} onChange={(done) => updateEntry(one.id, { done })} />
                </span>
                <p className={`hand !text-[2.6rem] ${one.done ? 'line-through opacity-70' : ''}`}>{one.text}</p>
              </div>
            ) : (
              <p className="hand !text-[1.8rem] opacity-90">No number one yet. Leave focus and flag the action that makes today a success.</p>
            )}
          </div>
          <span className="absolute -top-2 -left-1 grid h-9 w-9 place-items-center rounded-full bg-white text-sm font-extrabold b-text shadow-pill">1</span>
        </div>

        {(top[1] || top[2]) && (
          <div className="mt-5 space-y-2.5">
            <p className="px-1 text-xs font-semibold text-mute">Then, if there's time</p>
            {top.slice(1).map(
              (e, i) =>
                e && (
                  <div key={e.id} style={bstyle(color(e.bucketId))} className="relative flex items-center gap-3 card py-3 pr-4 pl-6">
                    <span className="absolute top-1/2 -left-2 grid h-7 w-7 -translate-y-1/2 place-items-center rounded-full b-fill text-xs font-extrabold shadow-pill ring-[2.5px] ring-white">
                      {i + 2}
                    </span>
                    <Checkbox checked={!!e.done} onChange={(done) => updateEntry(e.id, { done })} />
                    <p className={`hand ${e.done ? 'text-mute line-through' : ''}`}>{e.text}</p>
                  </div>
                ),
            )}
          </div>
        )}

        <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
          <Segmented size="sm" value={block} onChange={pickBlock} options={BLOCKS.map((b) => ({ value: b, label: `${b} min` }))} />
          <span className="min-w-[92px] text-center text-3xl font-extrabold tracking-tight tabular-nums">
            {mm}:{ss}
          </span>
          <button
            onClick={() => (left === 0 ? pickBlock(block) : setRunning((r) => !r))}
            aria-label={running ? 'Pause timer' : left === 0 ? 'Reset timer' : 'Start timer'}
            className="grid h-11 w-11 place-items-center rounded-full b-fill shadow-pill"
          >
            {left === 0 ? <RotateCcw size={18} /> : running ? <Pause size={18} /> : <Play size={18} className="ml-0.5" />}
          </button>
        </div>
        {left === 0 && <p className="mt-3 text-center text-sm font-semibold b-text">Block finished. Stand up before the next one.</p>}
      </div>
    </div>
  )
}
