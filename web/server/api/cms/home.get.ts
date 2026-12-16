export default cachedCms('cms-home', async (): Promise<HomeData> => {
  const [home, needs, sessions, about] = await Promise.all([
    cmsGet<any>('/globals/home-page', { depth: 1 }),
    cmsGet<any>('/support-needs', { ...all, sort: '_order' }),
    cmsGet<any>('/sessions', { ...all, sort: 'startTime' }),
    cmsGet<any>('/globals/about-page', { depth: 0 }),
  ])
  return {
    slides: (home.slides ?? []).map((s: any) => ({
      eyebrow: s.eyebrow,
      title: s.title,
      body: s.body,
      image: toImg(s.image, 'hero'),
    })),
    autoplaySeconds: home.autoplaySeconds ?? 6,
    steps: (home.steps ?? []).map((s: any) => ({ title: s.title, body: s.body })),
    visitImage: toImg(home.visitImage, 'card'),
    needs: needs.docs.map((n: any) => ({
      id: n.id,
      label: n.label,
      service: n.service,
      description: n.description,
      when: n.when,
      day: n.day,
      colour: n.colour,
    })),
    sessions: sessions.docs.map((s: any) => ({
      id: s.id,
      name: s.name,
      description: s.description,
      days: s.days ?? [],
      startTime: s.startTime,
      endTime: s.endTime,
      colour: s.colour,
    })),
    values: (about.values ?? []).map((v: any) => ({
      name: v.name,
      short: v.short,
      description: v.description,
      colour: v.colour,
    })),
  }
})
