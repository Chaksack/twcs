export default cachedCms('cms-team', async (): Promise<TeamData> => {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const [members, vacancies] = await Promise.all([
    cmsGet<any>('/team-members', { ...all, sort: '_order' }),
    cmsGet<any>('/vacancies', {
      ...all,
      sort: 'closingDate',
      where: { or: [{ closingDate: { greater_than_equal: today.toISOString() } }, { closingDate: { exists: false } }] },
    }),
  ])
  return {
    members: members.docs.map((m: any) => ({
      id: m.id,
      name: m.name,
      role: m.role,
      group: m.group,
      area: m.area,
      email: m.email,
      bio: m.bio,
      photo: toImg(m.photo, 'card'),
      colour: m.colour,
    })),
    vacancies: vacancies.docs.map((v: any) => ({
      id: v.id,
      title: v.title,
      hours: v.hours,
      summary: v.summary,
      closingDate: v.closingDate,
      url: v.url,
    })),
  }
})
