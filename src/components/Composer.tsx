import { ArrowUp, Circle, Heart, Minus, Square } from 'lucide-react'
import { useState } from 'react'
import type { EntryType } from '../lib/types'
import { ACCENT, bstyle, MOODS, moodOf } from '../lib/colors'
import { fromMinutes, toMinutes } from '../lib/dates'
import { useBucket, useStore } from '../lib/store'
import { BucketPicker, Segmented } from './ui'

const PLACEHOLDER: Record<EntryType, string> = {
  action: 'One clear action…',
  event: 'Something happening…',
  note: 'A thought worth keeping…',
  mood: 'How it feels, in a sentence…',
}

/** Rapid-logging bar: one sentence, one signifier, one bucket. */
export default function Composer({ date }: { date: string }) {
  const addEntry = useStore((s) => s.addEntry)
  const [type, setType] = useState<EntryType>('action')
  const [text, setText] = useState('')
  const [bucketId, setBucketId] = useState<string>()
  const [mood, setMood] = useState('good')
  const [start, setStart] = useState('')
  const bucket = useBucket(bucketId)
  const color = type === 'mood' ? moodOf(mood).color : (bucket?.color ?? ACCENT)

  const submit = () => {
    const t = text.trim()
    if (!t) return
    addEntry({
      date,
      type,
      text: t,
      bucketId: type === 'mood' ? undefined : bucketId,
      ...(type === 'mood' && { mood }),
      ...(type === 'event' && start && { start, end: fromMinutes(Math.min(toMinutes(start) + 60, 23 * 60 + 59)) }),
    })
    setText('')
  }

  return (
    <div style={bstyle(color)}>
      <div className="mb-2.5 flex flex-wrap items-center gap-2">
        <Segmented
          size="sm"
          value={type}
          onChange={setType}
          options={[
            { value: 'action', label: 'Action', icon: <Square size={12} strokeWidth={2.8} /> },
            { value: 'event', label: 'Event', icon: <Circle size={12} strokeWidth={2.8} /> },
            { value: 'note', label: 'Note', icon: <Minus size={12} strokeWidth={3} /> },
            { value: 'mood', label: 'Mood', icon: <Heart size={12} strokeWidth={2.8} /> },
          ]}
        />
        {type === 'event' && (
          <input
            type="time"
            aria-label="Start time (optional)"
            value={start}
            onChange={(e) => setStart(e.target.value)}
            className="h-7 rounded-full bg-well px-3 text-xs font-semibold"
          />
        )}
        {type === 'mood' && (
          <div className="flex flex-wrap gap-1">
            {MOODS.map((m) => (
              <button
                type="button"
                key={m.key}
                onClick={() => setMood(m.key)}
                aria-label={m.label}
                aria-pressed={mood === m.key}
                title={m.label}
                style={bstyle(m.color)}
                className={`grid h-8 w-8 place-items-center rounded-full text-base transition ${mood === m.key ? 'b-soft ring-2 ring-[var(--b)]' : 'hover:b-soft'}`}
              >
                {m.emoji}
              </button>
            ))}
          </div>
        )}
      </div>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          submit()
        }}
        className="flex items-center gap-2 rounded-full bg-well py-1.5 pr-1.5 pl-5"
      >
        <input
          value={text}
          maxLength={120}
          onChange={(e) => setText(e.target.value)}
          placeholder={PLACEHOLDER[type]}
          aria-label={`New ${type}`}
          className="hand min-w-0 flex-1 bg-transparent placeholder:text-[#b9b9c4]"
        />
        {type !== 'mood' && <BucketPicker up value={bucketId} onChange={setBucketId} />}
        <button
          type="submit"
          aria-label="Add entry"
          disabled={!text.trim()}
          className="grid h-9 w-9 shrink-0 place-items-center rounded-full b-fill transition disabled:opacity-40"
        >
          <ArrowUp size={18} strokeWidth={2.6} />
        </button>
      </form>
    </div>
  )
}
