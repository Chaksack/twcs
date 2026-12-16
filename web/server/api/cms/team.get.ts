export default cachedCms('cms-team', async (): Promise<TeamMember[]> => {
  const res = await cmsGet<any>('/team-members', { ...all, sort: '_order' })
  return res.docs.map((m: any) => ({
    id: m.id,
    name: m.name,
    role: m.role,
    group: m.group,
    bio: m.bio,
    photo: toImg(m.photo, 'card'),
    colour: m.colour,
  }))
})
