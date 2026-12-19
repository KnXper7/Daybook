import type { Habit } from './types'
import { dayOf, daysInMonth, monthDate, monthKey, today, weekOfMonth } from './dates'

export const isPlanned = (h: Habit, day: number) => !!h.plan[weekOfMonth(day)]?.includes(day)
export const weekDialled = (h: Habit, week: number) => h.plan[week] !== undefined

export function habitStats(h: Habit, log: Record<string, boolean>) {
  const dim = daysInMonth(h.month)
  const isDone = (d: number) => !!log[`${h.id}|${monthDate(h.month, d)}`]

  let planned = 0
  let done = 0
  for (let d = 1; d <= dim; d++) {
    if (isPlanned(h, d)) planned++
    if (isDone(d)) done++
  }
  const target = planned || dim
  const pct = Math.min(1, done / target)

  // Streak: walk back over the days that "count" (planned days, or every day in an un-dialled week).
  const t = today()
  const current = monthKey(t) === h.month
  const from = current ? dayOf(t) : h.month < monthKey(t) ? dim : 0
  let streak = 0
  for (let d = from; d >= 1; d--) {
    const counts = weekDialled(h, weekOfMonth(d)) ? isPlanned(h, d) : true
    if (!counts) continue
    if (isDone(d)) streak++
    else if (current && d === from) continue // today isn't over yet
    else break
  }
  return { planned, done, target, pct, streak }
}
