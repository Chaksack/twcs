import type { H3Event } from 'h3'

const EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

/** Reads a form body, drops bots (hidden "website" field), trims and length-limits strings. */
export async function readForm(event: H3Event) {
  const body = (await readBody<Record<string, unknown>>(event).catch(() => null)) ?? {}
  if (typeof body.website === 'string' && body.website.trim() !== '') {
    // Honeypot filled in: pretend it worked so bots learn nothing.
    return null
  }
  const get = (key: string, max = 2000) => {
    const v = body[key]
    return typeof v === 'string' ? v.trim().slice(0, max) : ''
  }
  return { get }
}

export function requireFields(fields: Record<string, string>) {
  const missing = Object.entries(fields)
    .filter(([, v]) => !v)
    .map(([k]) => k)
  if (missing.length) {
    throw createError({ statusCode: 400, statusMessage: `Please fill in: ${missing.join(', ')}` })
  }
}

export function requireEmail(email: string) {
  if (!EMAIL.test(email)) throw createError({ statusCode: 400, statusMessage: 'Please enter a valid email address' })
}
