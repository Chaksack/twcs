import { getPayload, Payload } from 'payload'
import config from '@/payload.config'

import { describe, it, beforeAll, expect } from 'vitest'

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
