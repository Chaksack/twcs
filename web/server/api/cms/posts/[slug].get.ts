export default cachedCms('cms-post', async (event): Promise<PostData> => {
  const slug = getRouterParam(event, 'slug') ?? ''
  const res = await cmsGet<any>('/posts', { limit: 1, depth: 1, where: { slug: { equals: slug } } })
  const doc = res.docs[0]
  if (!doc) throw createError({ statusCode: 404, statusMessage: 'Story not found' })
  const post = toPost(doc)
  const others = await cmsGet<any>('/posts', { limit: 50, depth: 1, sort: '-publishedAt', where: { id: { not_equals: post.id } } })
  const cards: Post[] = others.docs.map(toPostCard)
  const related = [...cards.filter((p) => p.category === post.category), ...cards.filter((p) => p.category !== post.category)].slice(0, 3)
  return { post, related }
})
