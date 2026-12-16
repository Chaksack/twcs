export default cachedCms('cms-get-involved', async (): Promise<GetInvolvedData> => {
  const [roles, partners, donations] = await Promise.all([
    cmsGet<any>('/volunteer-roles', { ...all, sort: '_order' }),
    cmsGet<any>('/partners', { ...all, sort: '_order' }),
    cmsGet<any>('/globals/donations', { depth: 0 }),
  ])
  return {
    roles: roles.docs.map((r: any) => ({
      id: r.id,
      title: r.title,
      description: r.description,
      commitment: r.commitment,
      colour: r.colour,
    })),
    partners: partners.docs.map((p: any) => ({ id: p.id, name: p.name, logo: toImg(p.logo, 'card'), url: p.url })),
    donations: {
      amounts: (donations.amounts ?? []).map((a: any) => ({ label: a.label, impact: a.impact })),
      monthlyUrl: donations.monthlyUrl,
      oneOffUrl: donations.oneOffUrl,
    },
  }
})
