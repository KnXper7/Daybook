import type { Entry } from './types'
import { addDays } from './dates'

const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/([,;])/g, '\\$1').replace(/\n/g, '\\n')
const day = (d: string) => d.replace(/-/g, '')
const time = (t: string) => t.replace(':', '') + '00'

/** All journal events as an iCalendar file. Times are "floating", so they show at the same clock time everywhere. */
export function buildICS(entries: Entry[]) {
  const stamp = new Date().toISOString().replace(/[-:]/g, '').slice(0, 15) + 'Z'
  const lines = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Daybook//EN', 'CALSCALE:GREGORIAN', 'X-WR-CALNAME:Daybook']
  for (const e of entries) {
    if (e.type !== 'event') continue
    lines.push('BEGIN:VEVENT', `UID:${e.id}@daybook`, `DTSTAMP:${stamp}`, `SUMMARY:${esc(e.text)}`)
    if (e.start) {
      lines.push(`DTSTART:${day(e.date)}T${time(e.start)}`)
      if (e.end) lines.push(`DTEND:${day(e.date)}T${time(e.end)}`)
    } else {
      lines.push(`DTSTART;VALUE=DATE:${day(e.date)}`, `DTEND;VALUE=DATE:${day(addDays(e.date, 1))}`)
    }
    lines.push('END:VEVENT')
  }
  lines.push('END:VCALENDAR')
  return lines.join('\r\n') + '\r\n'
}
