import type { Data, Entry, Habit } from './types'
import { addDays, dayOf, monthDate, monthKey, today, weekOfMonth } from './dates'

/** Sample journal built around today's date so every view has something to show. */
export function buildSample(): Data {
  const t = today()
  const y = addDays(t, -1)
  const month = monthKey(t)
  const todayN = dayOf(t)
  let n = 0
  const id = (p: string) => `s-${p}-${n++}`
  let clock = Date.now() - 86_400_000 * 3
  const e = (x: Omit<Entry, 'id' | 'createdAt'>): Entry => ({ ...x, id: id('e'), createdAt: clock++ })

  const [work, health, home, learn] = ['s-b-work', 's-b-health', 's-b-home', 's-b-learn']

  const entries: Entry[] = [
    // yesterday: two actions left open, waiting in "Review Yesterday"
    e({ date: y, type: 'action', text: 'Send the Q1 outline to Maya', bucketId: work, done: true, priority: 1 }),
    e({ date: y, type: 'event', text: 'Coffee with Dev', bucketId: home, start: '10:00', end: '10:45' }),
    e({ date: y, type: 'action', text: 'Renew the gym membership', bucketId: health }),
    e({ date: y, type: 'note', text: 'Shorter meetings left room for real work' }),
    e({ date: y, type: 'action', text: 'Reply to Sam about the offsite', bucketId: work }),
    e({ date: y, type: 'action', text: 'Water the plants', bucketId: home, done: true }),
    e({ date: y, type: 'mood', text: 'Worn out by late afternoon', mood: 'tired' }),
    // today
    e({ date: t, type: 'action', text: 'Ship the onboarding draft', bucketId: work, priority: 1 }),
    e({ date: t, type: 'mood', text: 'Steady after the morning walk', mood: 'calm' }),
    e({ date: t, type: 'action', text: 'Walk for thirty minutes before lunch', bucketId: health, priority: 2, done: true }),
    e({ date: t, type: 'event', text: 'Design review', bucketId: work, start: '14:00', end: '15:00' }),
    e({ date: t, type: 'action', text: 'Call the landlord about the heater', bucketId: home, priority: 3 }),
    e({ date: t, type: 'note', text: 'The weekly review could live on Sundays' }),
    e({ date: t, type: 'action', text: 'Read chapter four of Deep Work', bucketId: learn }),
    // around this week
    e({ date: addDays(t, -2), type: 'event', text: 'Spanish class', bucketId: learn, start: '18:00', end: '19:00' }),
    e({ date: addDays(t, -2), type: 'action', text: 'Book the dentist', bucketId: health, done: true }),
    e({ date: addDays(t, 1), type: 'event', text: 'Dentist', bucketId: health, start: '09:00', end: '10:00' }),
    e({ date: addDays(t, 1), type: 'event', text: 'Deep work block', bucketId: work, start: '10:30', end: '12:30' }),
    e({ date: addDays(t, 2), type: 'event', text: 'Team planning', bucketId: work, start: '11:00', end: '12:30' }),
    e({ date: addDays(t, 3), type: 'event', text: 'Dinner with Priya', bucketId: home, start: '19:00', end: '21:00' }),
    e({ date: addDays(t, 5), type: 'event', text: 'Spanish class', bucketId: learn, start: '18:00', end: '19:00' }),
    e({ date: addDays(t, 6), type: 'event', text: 'Farmers market', bucketId: home }),
  ]

  const lines = [
    'Finished the outline a day early',
    'Rough sleep, pushed through anyway',
    'Long walk by the river with Dev',
    'Got stuck on the pricing page',
    'Cooked for friends, stayed up too late',
    'First quiet morning in weeks',
    'Presentation went better than feared',
    'Skipped the gym, felt it all day',
    'Spanish class finally clicked',
    'Rainy day, cleared the inbox',
  ]
  const timeline: Record<string, string> = {}
  for (let d = 1; d < todayN; d++) if (d % 6 !== 4) timeline[monthDate(month, d)] = lines[(d - 1) % lines.length]

  const mkHabit = (key: string, name: string, letter: string, color: string, offsets: number[]): Habit => {
    const plan: Record<number, number[]> = {}
    // Only weeks up to the current one are dialled in.
    for (let w = 0; w <= weekOfMonth(todayN); w++) plan[w] = offsets.map((o) => w * 7 + o).filter((d) => d <= 31)
    return { id: `s-h-${key}`, month, name, letter, color, plan }
  }
  const habits = [
    mkHabit('stretch', 'Morning stretch', 'S', '#55CFA0', [1, 2, 3, 4, 5, 6, 7]),
    mkHabit('read', 'Read ten pages', 'R', '#6BA6F7', [1, 3, 5, 7]),
    mkHabit('phone', 'No phone after ten', 'N', '#937DF7', [2, 4, 6]),
  ]
  const habitLog: Record<string, boolean> = {}
  habits.forEach((h, hi) => {
    for (let d = 1; d < todayN; d++) {
      const planned = h.plan[weekOfMonth(d)]?.includes(d)
      if (planned && (d + hi) % 5 !== 0) habitLog[`${h.id}|${monthDate(month, d)}`] = true
    }
  })
  habitLog[`${habits[0].id}|${t}`] = true

  return {
    buckets: [
      { id: work, name: 'Work', color: '#937DF7' },
      { id: health, name: 'Health', color: '#55CFA0' },
      { id: home, name: 'Home', color: '#F79A6B' },
      { id: learn, name: 'Learning', color: '#6BA6F7' },
    ],
    entries,
    timeline,
    monthPlan: [
      { id: id('p'), month, text: 'Launch the new onboarding flow', bucketId: work, done: false },
      { id: id('p'), month, text: 'Run three times a week', bucketId: health, done: false },
      { id: id('p'), month, text: 'Fix the heater before the cold snap', bucketId: home, done: true },
      { id: id('p'), month, text: 'Finish Deep Work', bucketId: learn, done: false },
    ],
    habits,
    habitLog,
  }
}
