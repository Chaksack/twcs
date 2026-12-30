/**
 * Seeds the CMS with the content from the TWCShub design.
 *
 *   pnpm seed
 *
 * Safe to re-run: a collection is only filled when it is empty, and a page or settings
 * field is only filled when it is empty, so nothing an editor has written is replaced.
 * Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the first admin user.
 */
import crypto from 'crypto'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload, type CollectionSlug, type GlobalSlug, type Payload } from 'payload'
import config from '@payload-config'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const asset = (f: string) => path.resolve(dirname, 'assets', f)
const webImage = (f: string) => path.resolve(dirname, '../../../web/public/images', f)

async function isEmpty(payload: Payload, collection: CollectionSlug) {
  const { totalDocs } = await payload.count({ collection, overrideAccess: true })
  return totalDocs === 0
}

async function upload(payload: Payload, filePath: string, alt: string) {
  const existing = await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 1 })
  if (existing.docs[0]) return existing.docs[0].id
  const doc = await payload.create({ collection: 'media', data: { alt }, filePath })
  return doc.id
}

/** A one-page PDF saying "replace me", shared by every placeholder document. */
function placeholderPdf() {
  const text = 'Placeholder document. Replace this file in the CMS.'
  const stream = `BT /F1 18 Tf 72 720 Td (${text}) Tj ET`
  const objects = [
    '<< /Type /Catalog /Pages 2 0 R >>',
    '<< /Type /Pages /Kids [3 0 R] /Count 1 >>',
    '<< /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >>',
    `<< /Length ${stream.length} >>\nstream\n${stream}\nendstream`,
    '<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>',
  ]
  let out = '%PDF-1.4\n'
  const offsets: number[] = []
  objects.forEach((o, i) => {
    offsets.push(out.length)
    out += `${i + 1} 0 obj\n${o}\nendobj\n`
  })
  const xref = out.length
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`
  out += offsets.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')
  out += `trailer\n<< /Size ${objects.length + 1} /Root 1 0 R >>\nstartxref\n${xref}\n%%EOF\n`
  return Buffer.from(out, 'latin1')
}

async function placeholderDoc(payload: Payload) {
  const alt = 'Placeholder document (replace me)'
  const existing = await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 1 })
  if (existing.docs[0]) return existing.docs[0].id
  const data = placeholderPdf()
  const doc = await payload.create({
    collection: 'media',
    data: { alt },
    file: { data, mimetype: 'application/pdf', name: 'placeholder.pdf', size: data.length },
  })
  return doc.id
}

/** A date `days` from today at hh:mm local time. */
function at(days: number, hh: number, mm = 0) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hh, mm, 0, 0)
  return d.toISOString()
}

const isBlank = (v: unknown): boolean =>
  v == null ||
  v === '' ||
  (Array.isArray(v) && v.length === 0) ||
  (typeof v === 'object' && !Array.isArray(v) && Object.values(v as object).every(isBlank))

/** Sets each field of a global only when it is still empty. */
async function fill(payload: Payload, slug: GlobalSlug, values: Record<string, unknown>) {
  const current = (await payload.findGlobal({ slug, depth: 0, overrideAccess: true })) as unknown as Record<string, unknown>
  const data = Object.fromEntries(Object.entries(values).filter(([k]) => isBlank(current[k])))
  // Saving once also stores the defaults (address placeholders, hours…), so always save.
  await payload.updateGlobal({ slug, data, depth: 0 })
  return Object.keys(data)
}

// ---- Lexical helpers for blog bodies -----------------------------------------
const text = (t: string, format = 0) => ({ type: 'text', text: t, format, detail: 0, mode: 'normal', style: '', version: 1 })
const block = (type: string, children: object[], extra: object = {}) => ({
  type,
  format: '',
  indent: 0,
  version: 1,
  direction: 'ltr',
  children,
  ...extra,
})
const p = (...parts: (string | ReturnType<typeof text>)[]) =>
  block('paragraph', parts.map((x) => (typeof x === 'string' ? text(x) : x)), { textFormat: 0 })
const h2 = (t: string) => block('heading', [text(t)], { tag: 'h2' })
const ul = (items: [string, string][]) =>
  block(
    'list',
    items.map(([lead, rest], i) => block('listitem', [text(lead, 1), text(rest)], { value: i + 1 })),
    { listType: 'bullet', tag: 'ul', start: 1 },
  )
const lexBlock = (fields: Record<string, unknown>) => ({
  type: 'block',
  format: '',
  version: 2,
  fields: { id: crypto.randomBytes(12).toString('hex'), blockName: '', ...fields },
})
const image = (id: number | string) => ({ type: 'upload', format: '', version: 3, relationTo: 'media', value: id, fields: null })
const doc = (...children: object[]) => ({ root: block('root', children) }) as never

async function seed() {
  const payload = await getPayload({ config })
  const log = (m: string) => payload.logger.info(`[seed] ${m}`)

  // ---- Users -------------------------------------------------------------
  if (await isEmpty(payload, 'users')) {
    const email = process.env.SEED_ADMIN_EMAIL
    const password = process.env.SEED_ADMIN_PASSWORD
    if (email && password) {
      await payload.create({ collection: 'users', data: { email, password, name: 'Admin' } })
      log(`created admin user ${email}`)
    } else {
      log('no users yet — create the first admin at /admin, or set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD')
    }
  }
  const website = await payload.find({ collection: 'users', where: { email: { equals: 'website@twcs.local' } } })
  if (!website.docs[0]) {
    const apiKey = crypto.randomUUID()
    await payload.create({
      collection: 'users',
      data: {
        email: 'website@twcs.local',
        name: 'Website (form submissions)',
        password: crypto.randomBytes(24).toString('hex'),
        enableAPIKey: true,
        apiKey,
      },
    })
    log(`created "website" user. Put this in web/.env as NUXT_PAYLOAD_API_KEY=${apiKey}`)
  }

  // ---- Media ---------------------------------------------------------------
  const img = {
    pantry: await upload(payload, asset('pantry.jpg'), 'Volunteers with lanyards handing out food and tins at a community pantry'),
    bunting: await upload(payload, asset('bunting.jpg'), 'Union Jack bunting strung between trees'),
    support: await upload(payload, asset('support.jpg'), 'A peer support group talking together in a comfortable lounge'),
    seniors: await upload(payload, asset('seniors.jpg'), 'Older residents taking part in an activity session in a sports hall'),
    family: await upload(payload, asset('family.jpg'), 'Adults and children making crafts together at long tables'),
    kitchen: await upload(payload, asset('kitchen.jpg'), 'Volunteers carrying crates of food in a community kitchen'),
    skills: await upload(payload, asset('skills.jpg'), 'Women working together at a creative skills workshop'),
  }
  const pdf = await placeholderDoc(payload)
  log('media ready')

  // ---- Globals ---------------------------------------------------------------
  const filled = (slug: string, keys: string[]) => keys.length && log(`${slug}: filled ${keys.join(', ')}`)

  filled(
    'home-page',
    await fill(payload, 'home-page', {
      heroEyebrow: 'Community hub · Community Interest Company',
      heroTitle: 'Practical support, delivered by and for our community.',
      heroBody:
        'TWCShub brings local people, volunteers and partner organisations together to provide advice, skills and wellbeing support, with every surplus reinvested in the community we serve.',
      heroImage: img.pantry,
      approachImage: img.seniors,
      approach: [
        { title: 'Listen first', body: 'Programmes are shaped by what residents tell us they need.' },
        { title: 'Work in partnership', body: 'We connect public services, charities and businesses around one front door.' },
        { title: 'Measure what matters', body: 'We track outcomes, not just activity, and report them openly every year.' },
        { title: 'Reinvest every surplus', body: 'As a CIC, our income serves the community, never private shareholders.' },
      ],
      quote: {
        text: '[A short quote from a partner organisation or a member of the community about the difference TWCShub makes.]',
        name: '[Name]',
        role: '[Role, Organisation]',
      },
      volunteerBenefits: [
        { text: 'Induction and training before you start' },
        { text: 'A named coordinator to support you' },
        { text: 'References for work and study' },
      ],
    }),
  )

  filled(
    'about-page',
    await fill(payload, 'about-page', {
      intro:
        'A Community Interest Company that brings residents, volunteers and partner organisations together to deliver practical support where it is needed most.',
      heroImage: img.kitchen,
      purpose: 'To bring people together so that no one in our community has to face life’s challenges alone.',
      whatWeDo: 'A connected community where every resident can find help, offer help and move forward with confidence.',
      promise: 'Everyone who comes to us is met with respect, practical help and a community that shows up.',
      cicText: [
        {
          paragraph:
            'TWCShub operates as a Community Interest Company: a social enterprise that exists to benefit the community rather than private shareholders. We combine the warmth of a neighbourhood organisation with the discipline of a well-run business.',
        },
        {
          paragraph:
            'Our income comes from grants, contracts, partnerships and room hire. Every surplus is reinvested in programmes, people and the hub itself, and we publish an annual Community Interest Report setting out what we delivered.',
        },
      ],
      atAGlance: [
        { label: 'Legal form', value: 'Community Interest Company (CIC)' },
        { label: 'Registered', value: '[Country], company no. [number]' },
        { label: 'Founded', value: '[Year]' },
        { label: 'Based in', value: '[Town or district]' },
        { label: 'Governance', value: 'Volunteer board of [x] directors' },
        { label: 'Focus areas', value: 'Advice, skills, families, wellbeing, events, volunteering' },
      ],
      values: [
        { name: 'Unity', colour: 'teal', short: 'Stronger side by side.' },
        { name: 'Warmth', colour: 'amber', short: 'Welcomed, not processed.' },
        { name: 'Courage', colour: 'coral', short: 'We speak up and act.' },
        { name: 'Dignity', colour: 'purple', short: 'Respect in every interaction.' },
        { name: 'Growth', colour: 'green', short: 'Progress that lasts.' },
      ],
      timeline: [
        { year: '[Year]', colour: 'teal', title: 'Founded', body: '[How TWCShub began and the need it set out to meet.]' },
        { year: '[Year]', colour: 'amber', title: 'Incorporated as a CIC', body: '[Registration as a Community Interest Company.]' },
        { year: '[Year]', colour: 'purple', title: 'The hub opens', body: '[Opening of the hub and first programmes.]' },
        { year: '[Year]', colour: 'green', title: 'Today', body: '[Current reach, partners and next ambitions.]' },
      ],
      governance:
        'TWCShub is overseen by a volunteer board of directors who set strategy, manage risk and make sure we stay true to our community purpose. As a CIC, our assets are protected for community benefit and we report publicly every year.',
    }),
  )

  filled(
    'media-page',
    await fill(payload, 'media-page', {
      boilerplate:
        'TWCShub (Together We Can Support) is a Community Interest Company based in [town]. It brings residents, volunteers and partner organisations together to deliver free advice, skills and employment support, family activities, wellbeing groups and community events. Founded in [year], TWCShub reinvests every surplus in its programmes and publishes an annual Community Interest Report. Find out more at [website].',
    }),
  )

  filled(
    'site-settings',
    await fill(payload, 'site-settings', {
      summary:
        'A Community Interest Company bringing people, volunteers and partners together so no one faces life’s challenges alone.',
    }),
  )

  // ---- Collections ----------------------------------------------------------
  if (await isEmpty(payload, 'programmes')) {
    const programmes = [
      ['Advice and guidance', 'One-to-one help with benefits, housing, bills and official correspondence, with onward referral to specialist services.', 'Mon and Wed, [10:00–13:00]', 'teal'],
      ['Employability and skills', 'CV and interview coaching, digital skills and pathways into training, volunteering and paid work.', 'Thursdays, [13:00–15:00]', 'green'],
      ['Families and young people', 'Youth sessions, mentoring and parent support groups that strengthen families across generations.', 'Tue and Thu, [16:00–18:00]', 'orange'],
      ['Health and wellbeing', 'Peer support groups, social connection and supported access to health and counselling services.', 'Wednesdays, [14:00–15:30]', 'purple'],
      ['Community events', 'Open days, workshops and celebrations that connect residents, local organisations and businesses.', 'See the events calendar', 'amber'],
      ['Volunteering', 'Structured, supported roles with training, references and a clear route for people to give back.', 'Welcome evening, first Friday', 'navy'],
    ] as const
    for (const [title, description, schedule, colour] of programmes) {
      await payload.create({ collection: 'programmes', data: { title, description, schedule, colour } })
    }
    log('programmes')
  }

  if (await isEmpty(payload, 'events')) {
    const events = [
      { title: 'Community Open Day', category: 'Community', featured: true, start: at(9, 10), end: at(9, 15), venue: 'Main hall', cost: 'Free · all welcome', image: img.bunting, description: 'Our flagship annual gathering: meet the team, explore our programmes and connect with partner organisations, with music and food throughout the day.' },
      { title: 'Referral partners’ briefing', category: 'Partner briefing', start: at(14, 9, 30), end: at(14, 11), venue: 'Meeting room', description: 'For agencies referring residents: our programmes, referral routes and data sharing.' },
      { title: 'CV and interview workshop', category: 'Skills', start: at(21, 13), end: at(21, 15), venue: 'Training room', description: 'Practical coaching with volunteers from local employers.' },
      { title: 'Family morning', category: 'Family', start: at(30, 10), end: at(30, 12, 30), venue: 'Main hall', description: 'Activities for children and a space for parents and carers to connect.' },
      { title: 'Wellbeing and resilience session', category: 'Wellbeing', start: at(42, 14), end: at(42, 15, 30), venue: 'Quiet room', description: 'A facilitated group session on stress, sleep and finding support.' },
      { title: 'Volunteer information evening', category: 'Community', start: at(56, 17, 30), end: at(56, 19), venue: 'Main hall', description: 'Hear about volunteer roles, training and how to get started.' },
      // Past events, shown under “Recently”.
      { title: 'Launch of our peer support circles', category: 'Wellbeing', start: at(-12, 14), end: at(-12, 15, 30), venue: 'Quiet room', image: img.support, description: 'The first of our weekly peer support circles, open to all adults.' },
      { title: 'Women in work: CV and interview masterclass', category: 'Skills', start: at(-33, 13), end: at(-33, 15), venue: 'Training room', image: img.skills, description: 'A masterclass with volunteer coaches from local employers.' },
      { title: 'Family craft morning in the main hall', category: 'Family', start: at(-61, 10), end: at(-61, 12, 30), venue: 'Main hall', image: img.family, description: 'Crafts, stories and a chance for parents and carers to connect.' },
    ] as const
    for (const e of events) await payload.create({ collection: 'events', data: { ...e } })
    log('events')
  }

  if (await isEmpty(payload, 'team-members')) {
    const team = [
      { group: 'leadership', colour: 'teal', role: 'Hub Director', bio: 'Leads TWCShub’s strategy, partnerships and day-to-day operations. [Add a sentence on background and experience.]' },
      { group: 'leadership', colour: 'navy', role: 'Operations and Finance Manager', bio: 'Oversees finance, compliance, safeguarding and facilities, including our CIC reporting. [Add background.]' },
      { group: 'staff', colour: 'teal', role: 'Advice Services Coordinator', area: 'Advice and guidance' },
      { group: 'staff', colour: 'green', role: 'Employability Lead', area: 'Skills and work' },
      { group: 'staff', colour: 'orange', role: 'Youth and Families Worker', area: 'Families and young people' },
      { group: 'staff', colour: 'purple', role: 'Wellbeing Coordinator', area: 'Health and wellbeing' },
      { group: 'staff', colour: 'navy', role: 'Volunteer Manager', area: 'Volunteering' },
      { group: 'staff', colour: 'amber', role: 'Partnerships and Events Officer', area: 'Community events and partners' },
      { group: 'board', colour: 'navy', role: 'Chair', area: '[Professional background]' },
      { group: 'board', colour: 'teal', role: 'Treasurer', area: '[Professional background]' },
      { group: 'board', colour: 'purple', role: 'Director, Safeguarding', area: '[Professional background]' },
      { group: 'board', colour: 'green', role: 'Director, Community', area: '[Professional background]' },
    ] as const
    for (const t of team) await payload.create({ collection: 'team-members', data: { name: '[Full name]', ...t } })
    log('team')
  }

  if (await isEmpty(payload, 'partners')) {
    for (let i = 0; i < 6; i++) await payload.create({ collection: 'partners', data: { name: '[Partner name]' } })
    log('partner placeholders')
  }

  if (await isEmpty(payload, 'reports')) {
    const reports = [
      { kind: 'report', title: 'Community Interest Report [year]' },
      { kind: 'report', title: 'Community Interest Report [previous year]' },
      { kind: 'policy', title: 'Safeguarding policy' },
      { kind: 'policy', title: 'Equality, diversity and inclusion policy' },
      { kind: 'policy', title: 'Complaints procedure' },
    ] as const
    for (const r of reports) await payload.create({ collection: 'reports', data: { ...r, file: pdf } })
    log('reports and policies')
  }

  if (await isEmpty(payload, 'posts')) {
    await payload.create({
      collection: 'posts',
      data: {
        title: 'Why we launched peer support circles, and what we have learned',
        category: 'Wellbeing',
        featured: true,
        publishedAt: at(-3, 9),
        readMinutes: 6,
        excerpt:
          'One year on, our weekly circles have become one of the most-used services at the hub. Our wellbeing coordinator explains what makes them work.',
        image: img.support,
        imageCaption: 'A peer support circle at the hub. Sample image: replace with your own photography.',
        author: '[Author name]',
        authorRole: 'Wellbeing Coordinator',
        authorBio: '[Author name] is TWCShub’s Wellbeing Coordinator. [One or two sentences about their background and role.]',
        callout: {
          title: 'Join a peer support circle',
          text: 'Wednesdays, [14:00–15:30], Quiet room. Free, no need to book.',
          linkLabel: 'See upcoming sessions',
          linkUrl: '/events',
        },
        body: doc(
          p(text('[Sample article: replace with your own words.]', 2)),
          p(
            'When we opened the hub, many people came through the door looking for advice on a specific problem. But again and again, our team noticed something else: people wanted somewhere to talk, and someone who understood.',
          ),
          h2('Why peer support?'),
          p(
            'Peer support brings together people with shared experiences to help one another. It does not replace professional services; it sits alongside them, offering connection, practical tips and the reassurance that you are not on your own.',
          ),
          p('We designed our circles with residents, health partners and volunteers who had been through difficult times themselves.'),
          lexBlock({
            blockType: 'pullQuote',
            quote: '[A short quote from a circle member about what the group has meant to them.]',
            attribution: '[First name], circle member',
          }),
          h2('How the circles work'),
          p(
            'Each circle meets weekly for 90 minutes, led by a trained facilitator and a volunteer with lived experience. Groups are small, around eight people, so everyone has the chance to be heard.',
          ),
          ul([
            ['Open to all adults.', ' No referral or diagnosis needed.'],
            ['Confidential.', ' What is shared in the room stays in the room.'],
            ['Connected.', ' Facilitators can make a warm referral to specialist services.'],
          ]),
          lexBlock({
            blockType: 'stats',
            items: [
              { id: crypto.randomBytes(12).toString('hex'), value: '[000]', label: 'people attended in year one' },
              { id: crypto.randomBytes(12).toString('hex'), value: '[00]%', label: 'said they felt less isolated' },
              { id: crypto.randomBytes(12).toString('hex'), value: '[00]', label: 'volunteers trained as co-facilitators' },
            ],
          }),
          h2('What we have learned'),
          p(
            'Consistency matters more than we expected. People plan their week around the circle, so we keep the same day, time and room. We have also learned that a warm welcome at reception makes the biggest difference to whether someone comes back.',
          ),
          image(img.seniors),
          p(text('Many circle members now also join our weekly activity sessions.', 2)),
          h2('What comes next'),
          p(
            'This year we are adding an evening circle for people who work during the day, and a group for parents and carers. If you would like to join, or train as a volunteer co-facilitator, we would love to hear from you.',
          ),
        ),
      },
    })
    const posts = [
      ['Advice', 'Five questions to ask about your benefits entitlement', 'Our advice team shares the questions that most often unlock support residents did not know they could get.', img.pantry, 5],
      ['Volunteering', 'A day in the life of a community kitchen volunteer', 'From the morning delivery to the last cup of tea: what volunteering at the hub really involves.', img.kitchen, 4],
      ['Wellbeing', 'Staying active together: our over-60s activity sessions', 'How a weekly session in the sports hall became a highlight for dozens of older residents.', img.seniors, 4],
      ['Skills', 'Women in work: lessons from our employability programme', 'Participants and volunteer coaches reflect on confidence, CVs and first interviews.', img.skills, 6],
      ['Families', 'Making space for families: inside our Saturday mornings', 'Crafts, stories and a chance for parents and carers to connect.', img.family, 3],
      ['News', 'Community Open Day: everything you need to know', 'Times, activities and how to get involved in our biggest event of the year.', img.bunting, 3],
      ['Community', 'What residents told us at our annual forum', 'The priorities you set for next year, and what we are doing about them.', img.support, 5],
      ['Advice', 'Cost of living: where to find help this winter', 'A practical guide to local support, from energy bills to food and warm spaces.', img.pantry, 7],
      ['Volunteering', 'Meet the volunteers who keep the hub running', 'Five people, five reasons for giving their time.', img.kitchen, 4],
    ] as const
    for (const [i, [category, title, excerpt, image, readMinutes]] of posts.entries()) {
      await payload.create({
        collection: 'posts',
        data: {
          title,
          category,
          excerpt,
          image,
          readMinutes,
          publishedAt: at(-7 - i * 9, 9),
          author: '[Author name]',
          body: doc(p(text('[Sample article: replace with your own words.]', 2)), p(excerpt)),
        },
      })
    }
    log('blog posts')
  }

  if (await isEmpty(payload, 'press-releases')) {
    const releases = [
      ['TWCShub opens new community advice service', 'Free, confidential advice on benefits, housing and money now available five days a week.', -18],
      ['Local businesses join volunteer employability programme', '[Number] employers commit staff time to CV coaching and mock interviews for residents.', -60],
      ['Community Interest Report [year] published', 'Annual report sets out reach, outcomes and how every surplus was reinvested.', -110],
      ['Peer support circles launch to tackle loneliness', 'Weekly facilitated groups open to all adults, with no referral needed.', -380],
      ['TWCShub awarded [funder] grant for family programme', 'Three-year funding secures youth club, homework help and family mornings.', -450],
    ] as const
    for (const [title, summary, days] of releases) {
      await payload.create({ collection: 'press-releases', data: { title, summary, date: at(days, 9), file: pdf } })
    }
    log('press releases')
  }

  if (await isEmpty(payload, 'coverage')) {
    const coverage = [
      ['[Publication name]', 'Regional newspaper', 'Community hub helps [number] residents through cost-of-living pressures', -25],
      ['[Broadcaster]', 'Local radio', 'Interview: how TWCShub volunteers are tackling loneliness', -70],
      ['[Sector publication]', 'Trade press', 'Why the CIC model works for community hubs', -140],
    ] as const
    for (const [outlet, outletType, headline, days] of coverage) {
      await payload.create({ collection: 'coverage', data: { outlet, outletType, headline, date: at(days, 9) } })
    }
    log('coverage')
  }

  if (await isEmpty(payload, 'brand-assets')) {
    const mark = await upload(payload, webImage('twcshub-mark.png'), 'TWCShub logo mark')
    const resources = [
      { kind: 'resource', title: 'Logo pack', details: 'SVG, PNG · Full colour, navy, white', file: mark },
      { kind: 'resource', title: 'Brand guidelines', details: 'PDF · [size]', file: pdf },
      { kind: 'resource', title: 'Fact sheet', details: 'PDF · Updated [month year]', file: pdf },
    ] as const
    for (const r of resources) await payload.create({ collection: 'brand-assets', data: { ...r } })
    for (const key of ['pantry', 'kitchen', 'seniors', 'skills', 'family', 'support'] as const) {
      const media = await payload.findByID({ collection: 'media', id: img[key], depth: 0 })
      await payload.create({
        collection: 'brand-assets',
        data: { kind: 'photo', title: media.alt, details: 'Photo: Unsplash', file: img[key] },
      })
    }
    log('brand and photo downloads')
  }

  log('done')
  process.exit(0)
}

try {
  await seed()
} catch (err) {
  console.error(err)
  process.exit(1)
}
