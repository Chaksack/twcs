export default cachedCms('cms-media', async (): Promise<MediaData> => {
  const [page, releases, coverage, assets, programmes, reports] = await Promise.all([
    cmsGet<any>('/globals/media-page', { depth: 1 }),
    cmsGet<any>('/press-releases', { ...all, sort: '-date' }),
    cmsGet<any>('/coverage', { ...all, sort: '-date' }),
    cmsGet<any>('/brand-assets', { ...all, sort: '_order' }),
    cmsGet<any>('/programmes', { limit: 1, depth: 0 }),
    cmsGet<any>('/reports', { ...all, sort: '_order', where: { kind: { equals: 'report' } } }),
  ])
  const brand: BrandAsset[] = assets.docs
    .map((a: any) => ({
      id: a.id,
      kind: a.kind,
      title: a.title,
      details: a.details,
      url: fileUrl(a.file),
      image: a.kind === 'photo' ? toImg(a.file, 'card') : null,
    }))
    .filter((a: BrandAsset) => a.url)
  return {
    boilerplate: page.boilerplate,
    mediaKitUrl: fileUrl(page.mediaKit) || null,
    releases: releases.docs.map((r: any) => ({
      id: r.id,
      title: r.title,
      date: r.date,
      summary: r.summary,
      url: r.url,
      fileUrl: fileUrl(r.file) || null,
    })),
    coverage: coverage.docs.map((c: any) => ({
      id: c.id,
      outlet: c.outlet,
      outletType: c.outletType,
      headline: c.headline,
      date: c.date,
      url: c.url,
    })),
    assets: brand,
    heroImage: brand.find((a) => a.kind === 'photo')?.image ?? null,
    programmeCount: programmes.totalDocs ?? 0,
    latestReportUrl: reports.docs.map(toReport).find((r: CmsReport) => r.url)?.url ?? null,
  }
})
