export default cachedCms('cms-about', async (): Promise<AboutData> => {
  const [a, reports] = await Promise.all([
    cmsGet<any>('/globals/about-page', { depth: 1 }),
    cmsGet<any>('/reports', { ...all, sort: '_order' }),
  ])
  return {
    intro: a.intro ?? '',
    heroImage: toImg(a.heroImage, 'hero'),
    purpose: a.purpose,
    whatWeDo: a.whatWeDo,
    promise: a.promise,
    cicText: (a.cicText ?? []).map((p: any) => p.paragraph),
    atAGlance: (a.atAGlance ?? []).map((r: any) => ({ label: r.label, value: r.value })),
    values: (a.values ?? []).map((v: any) => ({ name: v.name, short: v.short, description: v.description, colour: v.colour })),
    timeline: (a.timeline ?? []).map((t: any) => ({ year: t.year, title: t.title, body: t.body, colour: t.colour })),
    governance: a.governance,
    reports: reports.docs.map(toReport).filter((r: CmsReport) => r.url),
  }
})
