import { describe, expect, it } from 'vitest'
import {
  articleCountText,
  brandHex,
  contactLabel,
  eventBadge,
  eventCountText,
  fileSize,
  filterPosts,
  newsItems,
  pastEvents,
  readMinutes,
  releaseYears,
  shareLinks,
  upcomingEvents,
  withHeadingIds,
} from '../shared/utils/content'
import type { CmsEvent, Post } from '../shared/types/cms'

const now = new Date('2027-03-10T12:00:00Z')

const event = (id: number, start: string, extra: Partial<CmsEvent> = {}): CmsEvent => ({
  id,
  title: `Event ${id}`,
  category: 'Community',
  featured: false,
  start,
  description: 'x',
  image: null,
  ...extra,
})

const post = (id: number, publishedAt: string, extra: Partial<Post> = {}): Post => ({
  id,
  slug: `post-${id}`,
  title: `Post ${id}`,
  category: 'News',
  excerpt: 'An excerpt',
  image: null,
  bodyHtml: '<p>Body</p>',
  publishedAt,
  featured: false,
  ...extra,
})

describe('brandHex', () => {
  it.each([
    ['teal', '#0E7C7B'],
    ['amber', '#F2A541'],
    ['coral', '#E4572E'],
    ['purple', '#7B3F8C'],
    ['green', '#3F8F4E'],
    ['orange', '#C2410C'],
    ['navy', '#1B2A41'],
  ] as const)('%s → %s', (c, hex) => expect(brandHex(c)).toBe(hex))
})

describe('eventBadge', () => {
  it('gives the month and day in the hub’s time zone', () => {
    expect(eventBadge('2027-03-14T10:00:00Z', 'Europe/London')).toEqual({ mon: 'MAR', day: '14' })
  })
  it('uses the local date when UTC is still the day before', () => {
    // 23:30 UTC on 30 June is 00:30 on 1 July in London (BST).
    expect(eventBadge('2027-06-30T23:30:00Z', 'Europe/London')).toEqual({ mon: 'JUL', day: '1' })
  })
})

describe('upcomingEvents and pastEvents', () => {
  const evs = [event(1, '2027-03-20T10:00:00Z'), event(2, '2027-03-01T10:00:00Z'), event(3, '2027-03-12T10:00:00Z'), event(4, '2027-02-01T10:00:00Z')]
  it('returns nothing for no events', () => {
    expect(upcomingEvents([], now)).toEqual([])
    expect(pastEvents([], now)).toEqual([])
  })
  it('lists future events soonest first', () => {
    expect(upcomingEvents(evs, now).map((e) => e.id)).toEqual([3, 1])
  })
  it('lists past events most recent first', () => {
    expect(pastEvents(evs, now).map((e) => e.id)).toEqual([2, 4])
  })
})

describe('newsItems', () => {
  it('returns nothing when there is no news', () => {
    expect(newsItems([], [], now)).toEqual([])
  })
  it('puts the next event first, then the latest posts, three at most', () => {
    const items = newsItems(
      [event(9, '2027-04-01T10:00:00Z'), event(8, '2027-03-15T10:00:00Z'), event(7, '2027-01-01T10:00:00Z')],
      [post(1, '2027-03-01T09:00:00Z', { category: 'Advice' }), post(2, '2027-03-05T09:00:00Z'), post(3, '2027-02-01T09:00:00Z')],
      now,
    )
    expect(items.map((i) => [i.tag, i.title])).toEqual([
      ['Event', 'Event 8'],
      ['News', 'Post 2'],
      ['Advice', 'Post 1'],
    ])
    expect(items[1].href).toBe('/blog/post-2')
  })
  it('fills with posts when nothing is coming up', () => {
    const items = newsItems([event(7, '2027-01-01T10:00:00Z')], [post(1, '2027-03-01T09:00:00Z')], now)
    expect(items.map((i) => i.tag)).toEqual(['News'])
  })
})

describe('readMinutes', () => {
  it('uses the editor’s value when there is one', () => {
    expect(readMinutes({ readMinutes: 6, bodyHtml: 'word' })).toBe(6)
  })
  it('works it out at 200 words a minute, rounding up', () => {
    expect(readMinutes({ bodyHtml: 'word '.repeat(401) })).toBe(3)
  })
  it('ignores markup and never says zero', () => {
    expect(readMinutes({ bodyHtml: '<p class="long-attribute-value"></p>' })).toBe(1)
  })
})

describe('withHeadingIds', () => {
  it('gives each h2 an id and lists it', () => {
    const { html, toc } = withHeadingIds('<h2>Why peer support?</h2><p>x</p>')
    expect(html).toContain('<h2 id="why-peer-support">Why peer support?</h2>')
    expect(toc).toEqual([{ id: 'why-peer-support', text: 'Why peer support?' }])
  })
  it('keeps ids unique and decodes entities in the list', () => {
    const { html, toc } = withHeadingIds('<h2>Q &amp; A</h2><h2>Q &amp; A</h2>')
    expect(toc.map((t) => t.id)).toEqual(['q-a', 'q-a-2'])
    expect(toc[0].text).toBe('Q & A')
    expect(html).toContain('id="q-a-2"')
  })
})

describe('filterPosts', () => {
  const posts = [
    post(1, '2027-03-01T09:00:00Z', { category: 'Advice', title: 'Cost of living: where to find help this winter' }),
    post(2, '2027-03-02T09:00:00Z', { category: 'Advice', title: 'Five questions about benefits' }),
    post(3, '2027-03-03T09:00:00Z', { category: 'Skills', title: 'Women in work', excerpt: 'Winter CV clinic' }),
  ]
  it('filters by category', () => {
    expect(filterPosts(posts, 'Advice', '').map((p) => p.id)).toEqual([1, 2])
  })
  it('"All" keeps every category', () => {
    expect(filterPosts(posts, 'All', '')).toHaveLength(3)
  })
  it('matches the query in the title or excerpt, ignoring case', () => {
    expect(filterPosts(posts, 'All', ' WINTER ').map((p) => p.id)).toEqual([1, 3])
    expect(filterPosts(posts, 'Advice', 'winter').map((p) => p.id)).toEqual([1])
  })
})

describe('fileSize', () => {
  it.each([
    [undefined, ''],
    [0, ''],
    [900, 'PDF · 1 KB'],
    [250_000, 'PDF · 244 KB'],
    [1_258_291, 'PDF · 1.2 MB'],
  ])('%s → %s', (bytes, label) => expect(fileSize(bytes)).toBe(label))
})

describe('eventCountText', () => {
  it.each([
    [6, 'All', '6 events scheduled'],
    [1, 'All', '1 event scheduled'],
    [2, 'Skills', '2 events · Skills'],
    [1, 'Partner briefing', '1 event · Partner briefing'],
    [0, 'Family', '0 events · Family'],
  ])('%i in %s → %s', (n, cat, text) => expect(eventCountText(n, cat)).toBe(text))
})

describe('contactLabel', () => {
  it.each([
    ['Amara Okafor', 'Contact Amara →'],
    ['  Jo  ', 'Contact Jo →'],
    ['[Full name]', 'Contact [first name] →'],
    ['', 'Contact [first name] →'],
  ])('%j → %s', (name, label) => expect(contactLabel(name)).toBe(label))
})

describe('articleCountText', () => {
  it.each([
    [6, 9, 'Showing 6 of 9 articles'],
    [1, 1, 'Showing 1 of 1 article'],
    [0, 0, 'Showing 0 of 0 articles'],
  ])('%i of %i → %s', (shown, total, text) => expect(articleCountText(shown, total)).toBe(text))
})

describe('shareLinks', () => {
  const links = shareLinks('https://twcshub.org/blog/a-b', 'Peer support & you')
  it('builds an email link with the title as subject and the URL in the body', () => {
    expect(links.email).toBe(
      'mailto:?subject=Peer%20support%20%26%20you&body=Peer%20support%20%26%20you%0A%0Ahttps%3A%2F%2Ftwcshub.org%2Fblog%2Fa-b',
    )
  })
  it('builds LinkedIn and Facebook share URLs with the encoded page URL', () => {
    expect(links.linkedin).toBe('https://www.linkedin.com/sharing/share-offsite/?url=https%3A%2F%2Ftwcshub.org%2Fblog%2Fa-b')
    expect(links.facebook).toBe('https://www.facebook.com/sharer/sharer.php?u=https%3A%2F%2Ftwcshub.org%2Fblog%2Fa-b')
  })
})

describe('releaseYears', () => {
  it('lists each year once, newest first', () => {
    const r = [{ date: '2025-03-01T09:00:00.000Z' }, { date: '2026-12-12T09:00:00.000Z' }, { date: '2025-11-01T09:00:00.000Z' }]
    expect(releaseYears(r)).toEqual(['2026', '2025'])
  })
  it('is empty with no releases', () => expect(releaseYears([])).toEqual([]))
})
