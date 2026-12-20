export type EntryType = 'action' | 'event' | 'note' | 'mood'

export interface Bucket {
  id: string
  name: string
  color: string
}

export interface Entry {
  id: string
  date: string // YYYY-MM-DD
  type: EntryType
  text: string
  bucketId?: string
  createdAt: number
  // actions
  done?: boolean
  priority?: 1 | 2 | 3
  status?: 'migrated' | 'dropped' // closed without being done
  migratedFrom?: string
  delegatedTo?: string // handed to someone else; still yours to follow up
  // events (time-blocking)
  start?: string // HH:MM
  end?: string
  // moods
  mood?: string
}

export interface PlanItem {
  id: string
  month: string // YYYY-MM
  text: string
  bucketId?: string
  done: boolean
}

export interface Habit {
  id: string
  month: string // the 30-day cycle this habit belongs to
  name: string
  letter: string
  color: string
  /** week index (0-based, days 1-7 = week 0) -> planned days of the month. A missing key = week not dialled in yet. */
  plan: Record<number, number[]>
}

export interface Data {
  buckets: Bucket[]
  entries: Entry[]
  timeline: Record<string, string> // date -> the one line
  monthPlan: PlanItem[]
  habits: Habit[]
  habitLog: Record<string, boolean> // `${habitId}|${date}`
}
