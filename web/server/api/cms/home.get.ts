export default cachedCms('cms-home', async (): Promise<HomeData> => {
  const now = new Date()
  const [home, programmes, partners, events, posts, reports] = await Promise.all([
    cmsGet<any>('/globals/home-page', { depth: 1 }),
    cmsGet<any>('/programmes', { ...all, sort: '_order' }),
    cmsGet<any>('/partners', { ...all, sort: '_order' }),
    cmsGet<any>('/events', { limit: 3, depth: 1, sort: 'start', where: { start: { greater_than_equal: now.toISOString() } } }),
    cmsGet<any>('/posts', { limit: 3, depth: 1, sort: '-publishedAt' }),
    cmsGet<any>('/reports', { limit: 1, depth: 1, sort: '_order', where: { kind: { equals: 'report' } } }),
  ])
  return {
    heroEyebrow: home.heroEyebrow ?? '',
    heroTitle: home.heroTitle ?? '',
    heroBody: home.heroBody ?? '',
    heroImage: toImg(home.heroImage, 'hero'),
    approachImage: toImg(home.approachImage, 'card'),
    approach: (home.approach ?? []).map((a: any) => ({ title: a.title, body: a.body })),
    quote: { text: home.quote?.text, name: home.quote?.name, role: home.quote?.role },
    volunteerBenefits: (home.volunteerBenefits ?? []).map((b: any) => b.text),
    programmes: programmes.docs.map(toProgramme),
    partners: partners.docs.map(toPartner),
    news: newsItems(events.docs.map(toEvent), posts.docs.map(toPostCard), now),
    report: reports.docs[0] ? toReport(reports.docs[0]) : null,
  }
})
