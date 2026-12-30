/** iCalendar helpers shared by the single-event and whole-calendar downloads. */
export const icsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
export const icsEsc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\r?\n/g, '\\n').replace(/([,;])/g, '\\$1')

/** One VEVENT block for an event (raw Payload document). */
export function icsEvent(e: any, site: any, siteUrl: string): string[] {
  const end = e.end || new Date(new Date(e.start).getTime() + 2 * 3600_000).toISOString()
  const location = e.venue || [site.streetAddress, site.townPostcode].filter(Boolean).join(', ')
  return [
    'BEGIN:VEVENT',
    `UID:twcs-event-${e.id}@${new URL(siteUrl).host}`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(e.start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${icsEsc(e.title)}`,
    `DESCRIPTION:${icsEsc(e.description ?? '')}`,
    `LOCATION:${icsEsc(location)}`,
    `URL:${siteUrl}/events#event-${e.id}`,
    'END:VEVENT',
  ]
}

export const icsCalendar = (events: string[][], name = 'TWCShub events') =>
  ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//TWCShub//Events//EN', `X-WR-CALNAME:${icsEsc(name)}`, ...events.flat(), 'END:VCALENDAR'].join(
    '\r\n',
  )
