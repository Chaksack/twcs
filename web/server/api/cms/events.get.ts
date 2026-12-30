export default cachedCms('cms-events', async (): Promise<EventsData> => {
  const res = await cmsGet<any>('/events', { ...all, sort: 'start' })
  const now = Date.now()
  const events: CmsEvent[] = res.docs.map(toEvent)
  // An event stays “upcoming” until it ends (or two hours after it starts, if no end is set).
  const until = (e: CmsEvent) => (e.end ? new Date(e.end).getTime() : new Date(e.start).getTime() + 2 * 3600_000)
  return {
    upcoming: events.filter((e) => until(e) >= now),
    past: events
      .filter((e) => until(e) < now)
      .reverse()
      .slice(0, 3),
  }
})
