export const pad = (n: number) => String(n).padStart(2, '0')

export const ymd = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`

export const parse = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d || 1)
}

export const today = () => ymd(new Date())

export const addDays = (s: string, n: number) => {
  const d = parse(s)
  d.setDate(d.getDate() + n)
  return ymd(d)
}

export const monthKey = (s: string) => s.slice(0, 7)

export const daysInMonth = (mk: string) => {
  const [y, m] = mk.split('-').map(Number)
  return new Date(y, m, 0).getDate()
}

export const addMonths = (mk: string, n: number) => {
  const [y, m] = mk.split('-').map(Number)
  const d = new Date(y, m - 1 + n, 1)
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}`
}

export const monthDate = (mk: string, day: number) => `${mk}-${pad(day)}`

export const dayOf = (s: string) => Number(s.slice(8, 10))

export const startOfWeek = (s: string) => addDays(s, -parse(s).getDay())

export const fmt = (s: string, opts: Intl.DateTimeFormatOptions) => parse(s).toLocaleDateString('en-US', opts)

export const WEEK_LETTERS = ['S', 'M', 'T', 'W', 'T', 'F', 'S']

/** Weeks of a 30-day cycle: days 1-7, 8-14, 15-21, 22-28, 29+. */
export const weekOfMonth = (day: number) => Math.floor((day - 1) / 7)

export const toMinutes = (t: string) => {
  const [h, m] = t.split(':').map(Number)
  return h * 60 + m
}

export const fromMinutes = (min: number) => `${pad(Math.floor(min / 60) % 24)}:${pad(min % 60)}`

export const fmtTime = (t?: string) => {
  if (!t) return ''
  const [h, m] = t.split(':').map(Number)
  const suffix = h >= 12 ? 'pm' : 'am'
  const h12 = h % 12 || 12
  return m ? `${h12}:${pad(m)}${suffix}` : `${h12}${suffix}`
}
