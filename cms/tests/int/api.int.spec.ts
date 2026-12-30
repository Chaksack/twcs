// @vitest-environment node
import type { Post } from '@/payload-types'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, expect } from 'vitest'

const dirname = path.dirname(fileURLToPath(import.meta.url))

let payload: Payload

describe('Access control', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('lets the public read published content', async () => {
    const events = await payload.find({ collection: 'events', overrideAccess: false })
    expect(events.docs).toBeDefined()
    const settings = await payload.findGlobal({ slug: 'site-settings', overrideAccess: false })
    expect(settings.timezone).toBeTruthy()
  })

  it.each([
    'programmes',
    'posts',
    'press-releases',
    'coverage',
    'brand-assets',
    'vacancies',
    'events',
    'team-members',
    'reports',
    'partners',
  ] as const)('lets the public read %s', async (collection) => {
    await expect(payload.find({ collection, overrideAccess: false })).resolves.toHaveProperty('docs')
  })

  it.each(['home-page', 'about-page', 'media-page', 'site-settings'] as const)(
    'lets the public read the %s global',
    async (slug) => {
      await expect(payload.findGlobal({ slug, overrideAccess: false })).resolves.toBeDefined()
    },
  )

  it.each(['contact-messages', 'volunteer-applications', 'newsletter-signups'] as const)(
    'hides %s from the public',
    async (collection) => {
      await expect(payload.find({ collection, overrideAccess: false })).rejects.toThrow()
    },
  )

  it('refuses anonymous form submissions straight to the CMS', async () => {
    await expect(
      payload.create({
        collection: 'contact-messages',
        overrideAccess: false,
        data: { topic: 'Something else', name: 'x', contact: 'x', message: 'x' },
      }),
    ).rejects.toThrow()
  })
})

const paragraph = (text: string): Post['body'] => ({
  root: {
    type: 'root',
    format: '',
    indent: 0,
    version: 1,
    direction: 'ltr' as const,
    children: [
      {
        type: 'paragraph',
        format: '',
        indent: 0,
        version: 1,
        direction: 'ltr',
        textFormat: 0,
        children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
      },
    ],
  },
})

describe('Posts', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
  })

  it('hides posts dated in the future from the public', async () => {
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString()
    const post = await payload.create({
      collection: 'posts',
      data: { title: 'Future test post', category: 'News', excerpt: 'x', publishedAt: tomorrow, body: paragraph('x') },
    })
    try {
      const found = await payload.find({
        collection: 'posts',
        overrideAccess: false,
        where: { slug: { equals: post.slug } },
      })
      expect(found.docs).toHaveLength(0)
    } finally {
      await payload.delete({ collection: 'posts', id: post.id })
    }
  })

  it('hides posts dated in the future from the website’s API key', async () => {
    const tomorrow = new Date(Date.now() + 86_400_000).toISOString()
    const post = await payload.create({
      collection: 'posts',
      data: { title: 'Future key test post', category: 'News', excerpt: 'x', publishedAt: tomorrow, body: paragraph('x') },
    })
    const website = await payload.create({
      collection: 'users',
      data: { email: `key-test-${Date.now()}@twcs.local`, password: crypto.randomUUID() },
    })
    try {
      const found = await payload.find({
        collection: 'posts',
        overrideAccess: false,
        user: { ...website, collection: 'users', _strategy: 'api-key' },
        where: { slug: { equals: post.slug } },
      })
      expect(found.docs).toHaveLength(0)
    } finally {
      await payload.delete({ collection: 'posts', id: post.id })
      await payload.delete({ collection: 'users', id: website.id })
    }
  })

  it('slugifies a post title and renders its body safely', async () => {
    const post = await payload.create({
      collection: 'posts',
      data: {
        title: 'Hello, World!',
        category: 'News',
        excerpt: 'x',
        publishedAt: new Date().toISOString(),
        body: paragraph('<script>x</script>'),
      },
    })
    try {
      expect(post.slug).toBe('hello-world')
      const read = await payload.findByID({ collection: 'posts', id: post.id })
      expect(read.bodyHtml).toContain('&lt;script&gt;')
      expect(read.bodyHtml).not.toContain('<script>')
    } finally {
      await payload.delete({ collection: 'posts', id: post.id })
    }
  })

  it('renders a picture placed in a post body', async () => {
    const media = await payload.create({
      collection: 'media',
      data: { alt: 'Inline test picture' },
      filePath: path.resolve(dirname, '../../src/seed/assets/pantry.jpg'),
    })
    const body = paragraph('Before the picture') as { root: { children: unknown[] } }
    body.root.children.push({ type: 'upload', format: '', version: 3, relationTo: 'media', value: media.id, fields: null })
    const post = await payload.create({
      collection: 'posts',
      data: { title: 'Picture test post', category: 'News', excerpt: 'x', publishedAt: new Date().toISOString(), body: body as Post['body'] },
    })
    try {
      const read = await payload.findByID({ collection: 'posts', id: post.id, depth: 0 })
      expect(read.bodyHtml).toContain('<img')
      expect(read.bodyHtml).toContain('alt="Inline test picture"')
    } finally {
      await payload.delete({ collection: 'posts', id: post.id })
      await payload.delete({ collection: 'media', id: media.id })
    }
  })
})
