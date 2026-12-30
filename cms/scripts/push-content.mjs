// Copies the website content from one Payload CMS to another over the REST API,
// e.g. from your local CMS to the live one on Vercel. Photos are re-uploaded.
//
//   TARGET_URL=https://cms-….vercel.app TARGET_API_KEY=… node scripts/push-content.mjs
//
// TARGET_API_KEY: an admin user's API key on the target (Users → you → Enable API key).
// SOURCE_URL defaults to http://localhost:3001. Content there is publicly readable.
//
// Safe to re-run: photos already on the target (same filename) are reused, and a
// collection that already has entries on the target is left alone. Page and settings
// globals are overwritten with the source's version.
// With WEBSITE_KEY_FILE set, it also makes sure a "website" user with a fresh API key
// exists on the target and writes that key to the file (for NUXT_PAYLOAD_API_KEY).
import { randomUUID } from 'node:crypto'
import { writeFileSync } from 'node:fs'

const SOURCE = (process.env.SOURCE_URL || 'http://localhost:3001').replace(/\/$/, '')
const TARGET = (process.env.TARGET_URL || '').replace(/\/$/, '')
const KEY = process.env.TARGET_API_KEY
const KEY_FILE = process.env.WEBSITE_KEY_FILE
if (!TARGET || !KEY) {
  console.error('Set TARGET_URL and TARGET_API_KEY.')
  process.exit(1)
}
const auth = { Authorization: `users API-Key ${KEY}` }

// Upload fields to remap from source media IDs to target media IDs.
const collections = [
  { slug: 'programmes', uploads: [], sort: '_order' },
  { slug: 'events', uploads: ['image'], sort: 'start' },
  { slug: 'posts', uploads: ['image'], sort: 'publishedAt' },
  { slug: 'team-members', uploads: ['photo'], sort: '_order' },
  { slug: 'vacancies', uploads: [], sort: 'closingDate' },
  { slug: 'partners', uploads: ['logo'], sort: '_order' },
  { slug: 'reports', uploads: ['file'], sort: '_order' },
  { slug: 'press-releases', uploads: ['file'], sort: 'date' },
  { slug: 'coverage', uploads: [], sort: 'date' },
  { slug: 'brand-assets', uploads: ['file'], sort: '_order' },
]
const globals = [
  { slug: 'site-settings', uploads: ['rateCard'] },
  { slug: 'home-page', uploads: ['heroImage', 'approachImage'] },
  { slug: 'about-page', uploads: ['heroImage'] },
  { slug: 'media-page', uploads: ['mediaKit'] },
]
// Read-only fields the target computes itself.
const COMPUTED = new Set(['bodyHtml'])
const SYSTEM = new Set(['id', 'createdAt', 'updatedAt', '_order', 'globalType', '_status'])

async function req(url, init = {}) {
  const res = await fetch(url, init)
  const text = await res.text()
  let body
  try {
    body = JSON.parse(text)
  } catch {
    body = text
  }
  if (!res.ok) throw new Error(`${init.method || 'GET'} ${url} → ${res.status} ${text.slice(0, 400)}`)
  return body
}
const src = (path) => req(`${SOURCE}/api${path}`)
const tgt = (path, init = {}) => req(`${TARGET}/api${path}`, { ...init, headers: { ...auth, ...init.headers } })
const json = (method, body) => ({ method, headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) })

// Drop system fields everywhere (including array row ids so the target makes its own).
function clean(value) {
  if (Array.isArray(value)) return value.map(clean)
  if (value && typeof value === 'object') {
    return Object.fromEntries(Object.entries(value).filter(([k]) => !SYSTEM.has(k) && !COMPUTED.has(k)).map(([k, v]) => [k, clean(v)]))
  }
  return value
}

function remap(doc, paths, ids) {
  // Pictures placed inside a blog post's text point at media too.
  const walk = (node) => {
    if (!node || typeof node !== 'object') return
    if (node.type === 'upload' && node.relationTo === 'media') node.value = mapId(node.value)
    for (const child of node.children || []) walk(child)
  }
  const mapId = (v) => {
    if (v == null) return v
    const id = typeof v === 'object' ? v.id : v
    if (!ids.has(id)) throw new Error(`No target photo for source media ${id}`)
    return ids.get(id)
  }
  if (doc.body?.root) walk(doc.body.root)
  for (const path of paths) {
    const [head, star, tail] = path.split('.')
    if (star === '*') {
      for (const row of doc[head] || []) if (tail in row) row[tail] = mapId(row[tail])
    } else if (head in doc) {
      doc[head] = mapId(doc[head])
    }
  }
  return doc
}

async function pushMedia() {
  const ids = new Map()
  const { docs } = await src('/media?limit=500&depth=0&sort=id')
  const existing = await tgt('/media?limit=500&depth=0')
  const byName = new Map(existing.docs.map((d) => [d.filename, d.id]))
  for (const m of docs) {
    if (byName.has(m.filename)) {
      ids.set(m.id, byName.get(m.filename))
      console.log(`  photo ${m.filename}: already there`)
      continue
    }
    const fileUrl = new URL(m.url, SOURCE).href
    const res = await fetch(fileUrl)
    if (!res.ok) throw new Error(`Download ${fileUrl} → ${res.status}`)
    const form = new FormData()
    form.append('file', new Blob([await res.arrayBuffer()], { type: m.mimeType }), m.filename)
    form.append('_payload', JSON.stringify({ alt: m.alt }))
    const created = await tgt('/media', { method: 'POST', body: form })
    ids.set(m.id, created.doc.id)
    console.log(`  photo ${m.filename}: uploaded`)
  }
  return ids
}

async function pushCollections(ids) {
  for (const { slug, uploads, sort } of collections) {
    const there = await tgt(`/${slug}?limit=0&depth=0`)
    const { docs } = await src(`/${slug}?limit=500&depth=0&sort=${sort}`)
    if (there.totalDocs > 0) {
      console.log(`  ${slug}: target already has ${there.totalDocs}, skipped (source has ${docs.length})`)
      continue
    }
    for (const d of docs) await tgt(`/${slug}`, json('POST', remap(clean(d), uploads, ids)))
    console.log(`  ${slug}: ${docs.length} added`)
  }
}

async function pushGlobals(ids) {
  for (const { slug, uploads } of globals) {
    const g = await src(`/globals/${slug}?depth=0`)
    await tgt(`/globals/${slug}`, json('POST', remap(clean(g), uploads, ids)))
    console.log(`  ${slug}: updated`)
  }
}

async function ensureWebsiteUser() {
  const email = 'website@twcs.local'
  const found = await tgt(`/users?where[email][equals]=${encodeURIComponent(email)}&depth=0`)
  const apiKey = randomUUID()
  const data = { enableAPIKey: true, apiKey }
  if (found.docs.length) {
    await tgt(`/users/${found.docs[0].id}`, json('PATCH', data))
    console.log(`  ${email}: API key replaced`)
  } else {
    await tgt('/users', json('POST', { ...data, email, name: 'Website', password: randomUUID() + randomUUID() }))
    console.log(`  ${email}: created`)
  }
  return apiKey
}

console.log(`Copying content ${SOURCE} → ${TARGET}`)
console.log('Photos')
const ids = await pushMedia()
console.log('Lists')
await pushCollections(ids)
console.log('Pages and settings')
await pushGlobals(ids)
if (KEY_FILE) {
  console.log('Website user')
  writeFileSync(KEY_FILE, (await ensureWebsiteUser()) + '\n', { mode: 0o600 })
  console.log(`  key written to ${KEY_FILE}`)
}
console.log('Done.')
