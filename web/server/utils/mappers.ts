/** Raw Payload documents → the small shapes the pages use. */

/** Makes media links inside rendered post HTML absolute, in case the CMS wrote them relative. */
export function absoluteMedia(html: string): string {
  const { payloadUrl } = useRuntimeConfig()
  return html.replace(/(^|[\s"',])\/api\/media\//g, `$1${payloadUrl}/api/media/`)
}

export const fileUrl = (m: any): string => {
  if (!m || typeof m !== 'object' || !m.url) return ''
  const { payloadUrl } = useRuntimeConfig()
  return String(m.url).startsWith('http') ? m.url : `${payloadUrl}${m.url}`
}

export const toEvent = (e: any): CmsEvent => ({
  id: e.id,
  title: e.title,
  category: e.category,
  featured: Boolean(e.featured),
  start: e.start,
  end: e.end,
  venue: e.venue,
  cost: e.cost,
  registrationUrl: e.registrationUrl,
  description: e.description,
  image: toImg(e.image, 'card'),
})

export const toPost = (p: any): Post => ({
  id: p.id,
  slug: p.slug,
  title: p.title,
  category: p.category,
  excerpt: p.excerpt,
  image: toImg(p.image, 'hero'),
  imageCaption: p.imageCaption,
  bodyHtml: absoluteMedia(p.bodyHtml ?? ''),
  author: p.author,
  authorRole: p.authorRole,
  authorBio: p.authorBio,
  publishedAt: p.publishedAt,
  readMinutes: p.readMinutes,
  featured: Boolean(p.featured),
  callout: p.callout ?? null,
})

/** A post for a list card: no body, a smaller picture. */
export const toPostCard = (p: any): Post => ({ ...toPost({ ...p, bodyHtml: '' }), image: toImg(p.image, 'card') })

export const toReport = (r: any): CmsReport => ({
  id: r.id,
  title: r.title,
  kind: r.kind ?? 'report',
  url: fileUrl(r.file),
  size: r.file?.filesize ?? null,
  updatedAt: r.file?.updatedAt ?? r.updatedAt,
})

export const toProgramme = (p: any): Programme => ({
  id: p.id,
  title: p.title,
  description: p.description,
  schedule: p.schedule,
  colour: p.colour,
})

export const toPartner = (p: any): Partner => ({ id: p.id, name: p.name, logo: toImg(p.logo, 'card'), url: p.url })
