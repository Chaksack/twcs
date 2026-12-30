/** Every upcoming event as one calendar, for “Subscribe to the calendar”. */
export default defineEventHandler(async (event) => {
  const [res, site] = await Promise.all([
    cmsGet<any>('/events', { ...all, depth: 0, sort: 'start', where: { start: { greater_than_equal: new Date().toISOString() } } }),
    cmsGet<any>('/globals/site-settings', { depth: 0 }),
  ])
  const { siteUrl } = useRuntimeConfig().public
  setResponseHeaders(event, {
    'Content-Type': 'text/calendar; charset=utf-8',
    'Content-Disposition': 'inline; filename="twcshub-events.ics"',
  })
  return icsCalendar(res.docs.map((e: any) => icsEvent(e, site, siteUrl)))
})
