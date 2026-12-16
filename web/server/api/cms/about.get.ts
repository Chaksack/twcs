export default cachedCms('cms-about', async (): Promise<AboutData> => {
  const [a, reports] = await Promise.all([
    cmsGet<any>('/globals/about-page', { depth: 1 }),
    cmsGet<any>('/reports', { ...all, sort: '_order' }),
  ])
  return {
    intro: a.intro,
    heroImage: toImg(a.heroImage, 'card'),
    purpose: a.purpose,
    whatWeDo: a.whatWeDo,
    promise: a.promise,
    cicText: (a.cicText ?? []).map((p: any) => p.paragraph),
    values: (a.values ?? []).map((v: any) => ({ name: v.name, short: v.short, description: v.description, colour: v.colour })),
    timeline: (a.timeline ?? []).map((t: any) => ({ year: t.year, title: t.title, body: t.body, colour: t.colour })),
    storyImage: toImg(a.storyImage, 'card'),
    reports: reports.docs
      .map((r: any) => ({ id: r.id, title: r.title, url: toImg(r.file)?.url ?? '' }))
      .filter((r: Report) => r.url),
  }
})
