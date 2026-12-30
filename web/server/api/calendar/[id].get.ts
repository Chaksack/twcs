/** Downloads a single event as an .ics file for the visitor's calendar. */
export default defineEventHandler(async (event) => {
  const id = Number(getRouterParam(event, 'id'))
  if (!Number.isInteger(id)) throw createError({ statusCode: 404 })
  const [e, site] = await Promise.all([
    cmsGet<any>(`/events/${id}`, { depth: 0 }).catch(() => null),
    cmsGet<any>('/globals/site-settings', { depth: 0 }),
  ])
  if (!e) throw createError({ statusCode: 404, statusMessage: 'Event not found' })
  const { siteUrl } = useRuntimeConfig().public
  setResponseHeaders(event, {
    'Content-Type': 'text/calendar; charset=utf-8',
    'Content-Disposition': `attachment; filename="twcshub-event-${e.id}.ics"`,
  })
  return icsCalendar([icsEvent(e, site, siteUrl)])
})
