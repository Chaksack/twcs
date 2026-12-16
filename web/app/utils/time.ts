const WEEKDAYS = ['sun', 'mon', 'tue', 'wed', 'thu', 'fri', 'sat'] as const
const DAY_NAMES = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']

const toMinutes = (hhmm: string) => {
  const [h, m] = hhmm.split(':').map(Number)
  return (h ?? 0) * 60 + (m ?? 0)
}

/** "09:00" → "9am", "13:30" → "1:30pm". */
export function fmtTime(hhmm: string) {
  const [h = 0, m = 0] = hhmm.split(':').map(Number)
  const suffix = h >= 12 && h < 24 ? 'pm' : 'am'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}${m ? `:${String(m).padStart(2, '0')}` : ''}${suffix}`
}

/** "10:00","12:00" → "10:00–12:00" (24h like the design's timetable). */
export const fmtRange = (a: string, b: string) => `${a}–${b}`

/** Day of week (0 = Sunday) and minutes since midnight at the hub. */
export function hubNow(timezone: string, date = new Date()) {
  const parts = new Intl.DateTimeFormat('en-GB', {
    timeZone: timezone,
    weekday: 'short',
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  }).formatToParts(date)
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  const day = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].indexOf(get('weekday'))
  return { day, minutes: Number(get('hour')) * 60 + Number(get('minute')) }
}

/** 1–6 → 'mon'…'sat'. Sunday (0) has no sessions, so maps to Monday. */
export const weekdayKey = (day: number): Weekday => (day >= 1 && day <= 6 ? (WEEKDAYS[day] as Weekday) : 'mon')

type Hours = Pick<SiteSettings, 'weekdayOpen' | 'weekdayClose' | 'saturdayOpen' | 'saturdayClose' | 'timezone'>

function hoursFor(s: Hours, day: number) {
  if (day === 0) return null
  return day === 6 ? { open: s.saturdayOpen, close: s.saturdayClose } : { open: s.weekdayOpen, close: s.weekdayClose }
}

/** "Open now · until 5pm" / "Closed · opens tomorrow at 9am". */
export function openStatus(s: Hours, date = new Date()) {
  const { day, minutes } = hubNow(s.timezone, date)
  const today = hoursFor(s, day)
  if (today && minutes >= toMinutes(today.open) && minutes < toMinutes(today.close)) {
    return { open: true, text: `Open now · until ${fmtTime(today.close)}` }
  }
  if (today && minutes < toMinutes(today.open)) {
    return { open: false, text: `Closed · opens today at ${fmtTime(today.open)}` }
  }
  for (let add = 1; add <= 7; add++) {
    const d = (day + add) % 7
    const h = hoursFor(s, d)
    if (h) {
      const when = add === 1 ? 'tomorrow' : DAY_NAMES[d]
      return { open: false, text: `Closed · opens ${when} at ${fmtTime(h.open)}` }
    }
  }
  return { open: false, text: 'Closed' }
}

/** Event date pieces in the hub's time zone. */
export function eventDate(iso: string, timezone: string) {
  const d = new Date(iso)
  const f = (o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat('en-GB', { timeZone: timezone, ...o }).format(d)
  return {
    mon: f({ month: 'short' }).toUpperCase(),
    day: f({ day: 'numeric' }),
    long: f({ weekday: 'long', day: 'numeric', month: 'long' }),
    time: f({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  }
}
