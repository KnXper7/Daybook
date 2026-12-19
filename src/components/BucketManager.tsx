import { Plus, Trash2 } from 'lucide-react'
import { useState } from 'react'
import { ACCENT, bstyle, PALETTE } from '../lib/colors'
import { useStore } from '../lib/store'
import { ColorPicker } from './ui'

/** Create, rename, recolour and delete buckets. Used in the modal and in onboarding. */
export default function BucketManager() {
  const buckets = useStore((s) => s.buckets)
  const { addBucket, updateBucket, deleteBucket } = useStore.getState()
  const nextColor = () => PALETTE.find((p) => !buckets.some((b) => b.color === p.hex))?.hex ?? ACCENT
  const [name, setName] = useState('')
  const [color, setColor] = useState<string>()
  const [editing, setEditing] = useState<string>()
  const [confirm, setConfirm] = useState<string>()
  const newColor = color ?? nextColor()

  const add = () => {
    if (!name.trim()) return
    addBucket(name.trim(), newColor)
    setName('')
    setColor(undefined)
  }

  return (
    <div className="space-y-4">
      {buckets.length > 0 && (
        <ul className="space-y-2">
          {buckets.map((b) => (
            <li key={b.id} style={bstyle(b.color)} className="rounded-[22px] b-soft p-1.5">
              <div className="flex items-center gap-2">
                <button
                  onClick={() => setEditing(editing === b.id ? undefined : b.id)}
                  aria-label={`Change colour of ${b.name}`}
                  aria-expanded={editing === b.id}
                  title="Change colour"
                  className="h-9 w-9 shrink-0 rounded-full b-fill ring-[3px] ring-white"
                />
                <input
                  value={b.name}
                  maxLength={24}
                  aria-label="Bucket name"
                  onChange={(e) => updateBucket(b.id, { name: e.target.value })}
                  className="h-9 min-w-0 flex-1 rounded-full bg-white px-4 text-sm font-bold"
                />
                {confirm === b.id ? (
                  <button onClick={() => deleteBucket(b.id)} className="h-9 rounded-full bg-[#d85c5c] px-3.5 text-xs font-bold text-white">
                    Delete?
                  </button>
                ) : (
                  <button
                    onClick={() => setConfirm(b.id)}
                    aria-label={`Delete ${b.name}`}
                    title="Delete (entries stay, uncategorised)"
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full text-mute hover:bg-white hover:text-[#d85c5c]"
                  >
                    <Trash2 size={16} />
                  </button>
                )}
              </div>
              {editing === b.id && (
                <div className="px-1.5 pt-3 pb-1.5">
                  <ColorPicker value={b.color} onChange={(c) => updateBucket(b.id, { color: c })} />
                </div>
              )}
            </li>
          ))}
        </ul>
      )}

      <form
        style={bstyle(newColor)}
        onSubmit={(e) => {
          e.preventDefault()
          add()
        }}
        className="space-y-3 rounded-[22px] border-[2.5px] border-dashed border-[#d9d9e0] p-3"
      >
        <div className="flex items-center gap-2">
          <span className="h-9 w-9 shrink-0 rounded-full b-fill" />
          <input
            value={name}
            maxLength={24}
            onChange={(e) => setName(e.target.value)}
            placeholder="New bucket name"
            aria-label="New bucket name"
            className="h-9 min-w-0 flex-1 rounded-full bg-well px-4 text-sm font-bold placeholder:font-medium placeholder:text-mute"
          />
          <button type="submit" disabled={!name.trim()} aria-label="Add bucket" className="grid h-9 w-9 shrink-0 place-items-center rounded-full b-fill disabled:opacity-40">
            <Plus size={18} strokeWidth={2.6} />
          </button>
        </div>
        <ColorPicker value={newColor} onChange={setColor} />
      </form>
    </div>
  )
}
