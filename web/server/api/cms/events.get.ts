export default cachedCms('cms-events', async (): Promise<CmsEvent[]> => {
  // Everything that hasn't finished yet (events without an end time count until their start day ends).
  const now = new Date()
  const startOfToday = new Date(now)
  startOfToday.setUTCHours(0, 0, 0, 0)
  const res = await cmsGet<any>('/events', {
    ...all,
    sort: 'start',
    where: {
      or: [{ end: { greater_than_equal: now.toISOString() } }, { start: { greater_than_equal: startOfToday.toISOString() } }],
    },
  })
  return res.docs.map((e: any) => ({
    id: e.id,
    title: e.title,
    category: e.category,
    featured: Boolean(e.featured),
    start: e.start,
    end: e.end,
    venue: e.venue,
    description: e.description,
    image: toImg(e.image, 'card'),
  }))
})
