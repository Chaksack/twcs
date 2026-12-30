import type { H3Event } from 'h3'

/** Flattens a nested object into Payload's bracket query syntax: where[start][greater_than]=… */
function toQuery(obj: Record<string, unknown>, prefix = ''): string[] {
  return Object.entries(obj).flatMap(([k, v]) => {
    const key = prefix ? `${prefix}[${k}]` : k
    if (v === undefined || v === null) return []
    if (typeof v === 'object') return toQuery(v as Record<string, unknown>, key)
    return [`${encodeURIComponent(key)}=${encodeURIComponent(String(v))}`]
  })
}

/** GET from the Payload REST API. */
export async function cmsGet<T = any>(path: string, query: Record<string, unknown> = {}): Promise<T> {
  const { payloadUrl } = useRuntimeConfig()
  const qs = toQuery(query).join('&')
  return $fetch<T>(`${payloadUrl}/api${path}${qs ? `?${qs}` : ''}`)
}

/** POST a new document into a Payload collection, as the website's API user. */
export async function cmsCreate(collection: string, data: Record<string, unknown>) {
  const { payloadUrl, payloadApiKey } = useRuntimeConfig()
  if (!payloadApiKey) throw createError({ statusCode: 500, statusMessage: 'Form submissions are not configured' })
  // A plain string, so Nitro's typed routes don't mistake this for one of our own GET routes.
  const url: string = `${payloadUrl}/api/${collection}`
  return $fetch(url, {
    method: 'POST',
    headers: { Authorization: `users API-Key ${payloadApiKey}` },
    body: data,
  })
}

/** A Payload media document → a small image object with an absolute URL. */
export function toImg(m: any, size?: 'card' | 'hero'): Img | null {
  if (!m || typeof m !== 'object' || !m.url) return null
  const { payloadUrl } = useRuntimeConfig()
  const sized = size ? m.sizes?.[size] : null
  const src: string = sized?.url || m.url
  return {
    url: src.startsWith('http') ? src : `${payloadUrl}${src}`,
    alt: m.alt ?? '',
    width: sized?.width ?? m.width,
    height: sized?.height ?? m.height,
  }
}

export const all = { limit: 200, depth: 1 }

/** Cached GET handler: CMS content is cached briefly so pages stay fast. */
export function cachedCms<T>(name: string, handler: (event: H3Event) => Promise<T>) {
  return defineCachedEventHandler(handler, {
    name,
    maxAge: Number(useRuntimeConfig().cmsCacheSeconds) || 60,
    swr: true,
    shouldBypassCache: () => import.meta.dev,
  })
}
