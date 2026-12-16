/** Downloads a single event as an .ics file for the visitor's calendar. */
const icsDate = (iso: string) => new Date(iso).toISOString().replace(/[-:]/g, '').replace(/\.\d{3}/, '')
const esc = (s: string) => s.replace(/\\/g, '\\\\').replace(/\n/g, '\\n').replace(/([,;])/g, '\\$1')

export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 404 })
  const [e, site] = await Promise.all([
    cmsGet<any>(`/events/${id}`, { depth: 0 }).catch(() => null),
    cmsGet<any>('/globals/site-settings', { depth: 0 }),
  ])
  if (!e) throw createError({ statusCode: 404, statusMessage: 'Event not found' })

  const end = e.end || new Date(new Date(e.start).getTime() + 2 * 3600_000).toISOString()
  const location = e.venue || [site.streetAddress, site.townPostcode].filter(Boolean).join(', ')
  const { siteUrl } = useRuntimeConfig().public
  const ics = [
    'BEGIN:VCALENDAR',
    'VERSION:2.0',
    'PRODID:-//TWCS//Events//EN',
    'BEGIN:VEVENT',
    `UID:twcs-event-${e.id}@${new URL(siteUrl).host}`,
    `DTSTAMP:${icsDate(new Date().toISOString())}`,
    `DTSTART:${icsDate(e.start)}`,
    `DTEND:${icsDate(end)}`,
    `SUMMARY:${esc(e.title)}`,
    `DESCRIPTION:${esc(e.description ?? '')}`,
    `LOCATION:${esc(location)}`,
    `URL:${siteUrl}/events`,
    'END:VEVENT',
    'END:VCALENDAR',
  ].join('\r\n')

  setResponseHeaders(event, {
    'Content-Type': 'text/calendar; charset=utf-8',
    'Content-Disposition': `attachment; filename="twcs-event-${e.id}.ics"`,
  })
  return ics
})
