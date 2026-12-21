import { ChevronRight, Flag, GripVertical, Trash2, X } from 'lucide-react'
import type { DragEvent } from 'react'
import type { Entry } from '../lib/types'
import { bstyle, moodOf } from '../lib/colors'
import { fmtTime } from '../lib/dates'
import { useBucket, useStore, useUI } from '../lib/store'
import { AutoText, BucketPicker, Checkbox } from './ui'

const DRAG_MIME = 'application/x-daybook-entry'

/** Props that make an element carry an entry towards a Top 3 slot. */
export function dragProps(id: string, image?: (e: DragEvent) => HTMLElement | null) {
  return {
    draggable: true,
    onDragStart: (e: DragEvent) => {
      e.dataTransfer.setData(DRAG_MIME, id)
      e.dataTransfer.effectAllowed = 'move'
      const el = image?.(e)
      if (el) e.dataTransfer.setDragImage(el, 18, 18)
      // Restyling the page inside dragstart can cancel the drag in Chrome, so wait a tick.
      setTimeout(() => useUI.getState().set({ dragId: id }), 0)
    },
    onDragEnd: () => useUI.getState().set({ dragId: null }),
  }
}

/** The BuJo signifier for an entry: checkbox, circle, dash or mood. */
export function Signifier({ entry }: { entry: Entry }) {
  const updateEntry = useStore((s) => s.updateEntry)
  if (entry.type === 'action') {
    if (entry.status === 'migrated') return <ChevronRight size={22} strokeWidth={2.5} className="mx-0.5 shrink-0 text-mute" aria-label="Migrated" />
    if (entry.status === 'dropped') return <X size={20} strokeWidth={2.5} className="mx-[3px] shrink-0 text-mute" aria-label="Dropped" />
    return <Checkbox checked={!!entry.done} onChange={(done) => updateEntry(entry.id, { done })} />
  }
  if (entry.type === 'event')
    return (
      <span className="grid h-[26px] w-[26px] shrink-0 place-items-center" aria-label="Event">
        <span className="h-4 w-4 rounded-full border-[2.5px] b-border" />
      </span>
    )
  if (entry.type === 'note')
    return (
      <span className="grid h-[26px] w-[26px] shrink-0 place-items-center" aria-label="Note">
        <span className="h-[3px] w-3.5 rounded-full b-fill" />
      </span>
    )
  return (
    <span className="grid h-[26px] w-[26px] shrink-0 place-items-center text-lg" aria-label={`Mood: ${moodOf(entry.mood).label}`}>
      {moodOf(entry.mood).emoji}
    </span>
  )
}

export default function EntryRow({ entry }: { entry: Entry }) {
  const bucket = useBucket(entry.bucketId)
  const { updateEntry, deleteEntry, setPriority } = useStore.getState()
  const closed = !!entry.status
  const isMood = entry.type === 'mood'
  const color = bucket?.color ?? (isMood ? moodOf(entry.mood).color : undefined)

  const cyclePriority = () => setPriority(entry.id, entry.priority ? (entry.priority === 3 ? undefined : ((entry.priority + 1) as 2 | 3)) : 1)

  return (
    <div
      style={bstyle(color)}
      data-row
      className={`group relative flex min-h-11 items-center gap-2.5 rounded-2xl py-1 pr-1.5 pl-2.5 transition-colors ${entry.priority ? 'b-soft' : ''}`}
    >
      {entry.priority && (
        <span className="absolute -top-2 -left-2 grid h-6 w-6 place-items-center rounded-full b-fill text-[11px] font-extrabold shadow-pill ring-[2.5px] ring-white">
          {entry.priority}
        </span>
      )}
      {entry.type === 'action' && !closed && (
        <span
          {...dragProps(entry.id, (e) => (e.currentTarget as HTMLElement).closest<HTMLElement>('[data-row]'))}
          title="Drag into the top 3"
          aria-label="Drag into the top 3"
          className="-mr-1.5 -ml-1.5 hidden h-7 w-4 shrink-0 cursor-grab place-items-center text-mute opacity-0 transition group-hover:opacity-100 active:cursor-grabbing min-[640px]:grid"
        >
          <GripVertical size={14} />
        </span>
      )}
      <Signifier entry={entry} />
      <div className={`flex min-w-0 flex-1 items-center ${isMood ? 'rounded-[18px] b-soft px-3.5' : ''}`}>
        <AutoText
          value={entry.text}
          label="Entry text"
          onChange={(text) => updateEntry(entry.id, { text })}
          className={`hand py-1 ${entry.done || closed ? 'text-mute line-through decoration-[1.5px]' : ''} ${isMood ? 'b-text' : ''}`}
        />
      </div>
      {entry.type === 'event' && entry.start && (
        <span className="shrink-0 text-xs font-semibold text-mute">
          {fmtTime(entry.start)}
          {entry.end ? `–${fmtTime(entry.end)}` : ''}
        </span>
      )}
      {entry.migratedFrom && !closed && <span className="hidden shrink-0 text-[11px] font-semibold text-mute sm:inline">carried over</span>}
      {closed && <span className="shrink-0 text-[11px] font-semibold text-mute">{entry.status}</span>}
      {!isMood && <BucketPicker compact value={entry.bucketId} onChange={(bucketId) => updateEntry(entry.id, { bucketId })} />}
      {entry.type === 'action' && !closed && (
        <button
          onClick={cyclePriority}
          aria-label={entry.priority ? `Priority ${entry.priority}. Change` : 'Set priority'}
          title="Rank in today's top 3"
          className={`grid h-7 w-7 shrink-0 place-items-center rounded-full transition ${entry.priority ? 'b-text' : 'text-mute opacity-0 group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-well'}`}
        >
          <Flag size={15} strokeWidth={2.2} fill={entry.priority ? 'currentColor' : 'none'} />
        </button>
      )}
      <button
        onClick={() => deleteEntry(entry.id)}
        aria-label="Delete entry"
        title="Delete"
        className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-mute opacity-0 transition group-focus-within:opacity-100 group-hover:opacity-100 hover:bg-[#fdeeee] hover:text-[#d85c5c]"
      >
        <Trash2 size={15} />
      </button>
    </div>
  )
}
