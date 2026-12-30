export default cachedCms('cms-blog', async (): Promise<BlogData> => {
  const res = await cmsGet<any>('/posts', { limit: 500, depth: 1, sort: '-publishedAt' })
  const posts: Post[] = res.docs.map(toPostCard)
  const featured = posts.find((p) => p.featured) ?? posts[0] ?? null
  if (featured) {
    const raw = res.docs.find((d: any) => d.id === featured.id)
    featured.image = toImg(raw?.image, 'hero')
  }
  return { featured, posts: posts.filter((p) => p !== featured) }
})
