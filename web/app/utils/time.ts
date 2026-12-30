const fmt = (iso: string, timezone: string, o: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat('en-GB', { timeZone: timezone, ...o }).format(new Date(iso))

/** Event date pieces in the hub's time zone. */
export function eventDate(iso: string, timezone: string) {
  return {
    long: fmt(iso, timezone, { weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' }),
    short: fmt(iso, timezone, { day: 'numeric', month: 'long', year: 'numeric' }),
    time: fmt(iso, timezone, { hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }),
  }
}

/** "10:00–15:00" (24-hour, as in the design); just the start time when there is no end. */
export function timeRange(start: string, end: string | null | undefined, timezone: string) {
  const a = eventDate(start, timezone).time
  return end ? `${a}–${eventDate(end, timezone).time}` : a
}
