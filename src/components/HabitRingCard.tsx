import { Check, Flame, MoreVertical } from 'lucide-react'
import type { Habit } from '../lib/types'
import { bstyle } from '../lib/colors'
import { habitStats } from '../lib/habits'
import { useStore } from '../lib/store'
import { FloatBadge, Ring } from './ui'

/** Squircle progress-ring card. Tapping the ring ticks the habit for `date`. */
export default function HabitRingCard({ habit, date, onMenu, compact }: { habit: Habit; date?: string; onMenu?: () => void; compact?: boolean }) {
  const log = useStore((s) => s.habitLog)
  const toggle = useStore((s) => s.toggleHabitDay)
  const { pct, done, target, streak } = habitStats(habit, log)
  const doneToday = !!date && !!log[`${habit.id}|${date}`]

  const inner = doneToday ? (
    <span className={`grid place-items-center rounded-full b-fill ${compact ? 'h-8 w-8' : 'h-11 w-11'}`}>
      <Check size={compact ? 16 : 22} strokeWidth={3} />
    </span>
  ) : (
    <span className={`font-extrabold b-text ${compact ? 'text-sm' : 'text-lg'}`}>{Math.round(pct * 100)}%</span>
  )

  return (
    <div style={bstyle(habit.color)} className={`relative flex flex-col items-center card pb-7 ${compact ? 'px-2 pt-10' : 'px-3 pt-9'}`}>
      {onMenu && (
        <button
          onClick={onMenu}
          aria-label={`Edit ${habit.name}`}
          title="Edit habit"
          className="absolute top-2.5 left-2.5 grid h-7 w-7 place-items-center rounded-full text-mute hover:bg-well hover:text-ink"
        >
          <MoreVertical size={16} />
        </button>
      )}
      <span className="absolute top-3 right-3.5 text-[11px] font-bold text-mute">
        {done}/{target}
      </span>
      {date ? (
        <button onClick={() => toggle(habit.id, date)} aria-pressed={doneToday} aria-label={`${habit.name}: mark ${doneToday ? 'not done' : 'done'} today`} className="rounded-full">
          <Ring value={pct} size={compact ? 66 : 92} stroke={compact ? 8 : 10}>{inner}</Ring>
        </button>
      ) : (
        <Ring value={pct} size={compact ? 66 : 92} stroke={compact ? 8 : 10}>{inner}</Ring>
      )}
      <p className="hand-sm mt-2 line-clamp-2 text-center">{habit.name}</p>
      <FloatBadge className="-bottom-3 left-1/2 -translate-x-1/2">
        <Flame size={13} strokeWidth={2.6} />
        {streak}
      </FloatBadge>
    </div>
  )
}
