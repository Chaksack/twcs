import type { BrandColour, CmsEvent, NewsItem, Post } from '../types/cms'

const HEX: Record<BrandColour, string> = {
  teal: '#0E7C7B',
  amber: '#F2A541',
  coral: '#E4572E',
  purple: '#7B3F8C',
  green: '#3F8F4E',
  orange: '#C2410C',
  navy: '#1B2A41',
}

/** A brand colour name → its hex value (teal for anything unknown). */
export function brandHex(colour: BrandColour | string | null | undefined): string {
  return HEX[colour as BrandColour] ?? HEX.teal
}

/** The month and day shown on an event's date badge, in the hub's time zone. */
export function eventBadge(iso: string, tz: string): { mon: string; day: string } {
  const parts = new Intl.DateTimeFormat('en-GB', { timeZone: tz, month: 'short', day: 'numeric' }).formatToParts(new Date(iso))
  const get = (t: string) => parts.find((p) => p.type === t)?.value ?? ''
  return { mon: get('month').slice(0, 3).toUpperCase(), day: get('day') }
}

const time = (iso: string) => new Date(iso).getTime()

/** Events starting now or later, soonest first. */
export function upcomingEvents<T extends { start: string }>(events: T[], now: Date): T[] {
  return events.filter((e) => time(e.start) >= now.getTime()).sort((a, b) => time(a.start) - time(b.start))
}

/** Events that have started, most recent first. */
export function pastEvents<T extends { start: string }>(events: T[], now: Date): T[] {
  return events.filter((e) => time(e.start) < now.getTime()).sort((a, b) => time(b.start) - time(a.start))
}

/** “Latest from the hub”: the next event, then the newest posts; three cards at most. */
export function newsItems(events: CmsEvent[], posts: Post[], now: Date): NewsItem[] {
  const next = upcomingEvents(events, now)[0]
  const items: NewsItem[] = next
    ? [{ key: `event-${next.id}`, tag: 'Event', date: next.start, title: next.title, href: `/events#event-${next.id}`, image: next.image }]
    : []
  const latest = [...posts].sort((a, b) => time(b.publishedAt) - time(a.publishedAt))
  for (const p of latest) {
    if (items.length >= 3) break
    items.push({ key: `post-${p.id}`, tag: p.category, date: p.publishedAt, title: p.title, href: `/blog/${p.slug}`, image: p.image })
  }
  return items
}

/** Minutes to read: the editor's figure, else 200 words a minute, at least 1. */
export function readMinutes(post: { readMinutes?: number | null; bodyHtml?: string | null }): number {
  if (post.readMinutes && post.readMinutes > 0) return post.readMinutes
  const words = (post.bodyHtml ?? '')
    .replace(/<[^>]*>/g, ' ')
    .split(/\s+/)
    .filter(Boolean).length
  return Math.max(1, Math.ceil(words / 200))
}

const decode = (s: string) =>
  s
    .replace(/<[^>]*>/g, '')
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, '<')
    .replace(/&gt;/g, '>')
    .replace(/&nbsp;/g, ' ')
    .replace(/&amp;/g, '&')

const slug = (s: string) =>
  s
    .normalize('NFKD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .replace(/['’]/g, '')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '') || 'section'

/** Adds an id to every <h2> and returns the list for “In this article”. */
export function withHeadingIds(html: string): { html: string; toc: { id: string; text: string }[] } {
  const toc: { id: string; text: string }[] = []
  const seen = new Map<string, number>()
  const out = html.replace(/<h2(\s[^>]*)?>([\s\S]*?)<\/h2>/g, (_m, _attrs, inner: string) => {
    const text = decode(inner).trim()
    const base = slug(text)
    const n = (seen.get(base) ?? 0) + 1
    seen.set(base, n)
    const id = n === 1 ? base : `${base}-${n}`
    toc.push({ id, text })
    return `<h2 id="${id}">${inner}</h2>`
  })
  return { html: out, toc }
}

/** The Blog's topic buttons and search box. */
export function filterPosts(posts: Post[], category: string, query: string): Post[] {
  const q = query.trim().toLowerCase()
  return posts.filter(
    (p) => (category === 'All' || p.category === category) && (!q || `${p.title} ${p.excerpt}`.toLowerCase().includes(q)),
  )
}

/** “PDF · 1.2 MB” for a download, or '' when the size is unknown. */
export function fileSize(bytes?: number | null): string {
  if (!bytes || bytes <= 0) return ''
  if (bytes < 1024 * 1024) return `PDF · ${Math.max(1, Math.round(bytes / 1024))} KB`
  return `PDF · ${(bytes / (1024 * 1024)).toFixed(1)} MB`
}

/** “6 events scheduled” for All, “2 events · Skills” for a category. */
export function eventCountText(n: number, category: string): string {
  const noun = n === 1 ? 'event' : 'events'
  return category === 'All' ? `${n} ${noun} scheduled` : `${n} ${noun} · ${category}`
}

/** “Contact Amara →” from a member’s name; keeps the canvas placeholder until a real name is set. */
export function contactLabel(name?: string | null): string {
  const n = (name ?? '').trim()
  const first = !n || /^\[.*\]$/.test(n) ? '[first name]' : n.split(/\s+/)[0]
  return `Contact ${first} →`
}

/** “Showing 6 of 9 articles” under the blog filters. */
export function articleCountText(shown: number, total: number): string {
  return `Showing ${shown} of ${total} ${total === 1 ? 'article' : 'articles'}`
}

/** Share targets for a blog post: email, LinkedIn and Facebook. */
export function shareLinks(url: string, title: string): { email: string; linkedin: string; facebook: string } {
  const u = encodeURIComponent(url)
  const t = encodeURIComponent(title)
  return {
    email: `mailto:?subject=${t}&body=${t}%0A%0A${u}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${u}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${u}`,
  }
}

/** The years that press releases fall in, newest first, for the year filter. */
export function releaseYears(releases: { date: string }[]): string[] {
  const years = new Set(releases.map((r) => String(new Date(r.date).getUTCFullYear())))
  return [...years].sort((a, b) => Number(b) - Number(a))
}
