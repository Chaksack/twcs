/**
 * Seeds the CMS with the content from the TWCS design.
 *
 *   pnpm seed
 *
 * Safe to re-run: each collection or global is only filled when it is empty.
 * Set SEED_ADMIN_EMAIL and SEED_ADMIN_PASSWORD to create the first admin user.
 */
import crypto from 'crypto'
import path from 'path'
import { fileURLToPath } from 'url'
import { getPayload, type CollectionSlug, type Payload } from 'payload'
import config from '@payload-config'

const dirname = path.dirname(fileURLToPath(import.meta.url))
const asset = (f: string) => path.resolve(dirname, 'assets', f)

async function isEmpty(payload: Payload, collection: CollectionSlug) {
  const { totalDocs } = await payload.count({ collection, overrideAccess: true })
  return totalDocs === 0
}

async function upload(payload: Payload, file: string, alt: string) {
  const existing = await payload.find({ collection: 'media', where: { alt: { equals: alt } }, limit: 1 })
  if (existing.docs[0]) return existing.docs[0].id
  const doc = await payload.create({ collection: 'media', data: { alt }, filePath: asset(file) })
  return doc.id
}

/** A date `days` from today at hh:mm local time. */
function at(days: number, hh: number, mm = 0) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  d.setHours(hh, mm, 0, 0)
  return d.toISOString()
}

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
    log(`created "website" user. Put this in web/.env as PAYLOAD_API_KEY=${apiKey}`)
  }

  // ---- Media ---------------------------------------------------------------
  const img = {
    plan: await upload(payload, 'hero-plan.jpg', 'Three women talking through a plan together on a sofa with a laptop'),
    friends: await upload(payload, 'friends.jpg', 'Three friends laughing and hugging outdoors'),
    celebration: await upload(payload, 'celebration.jpg', 'Women dancing to drummers at an outdoor community celebration'),
    meeting: await upload(payload, 'meeting.jpg', 'Community members gathered under a shelter for a meeting'),
    bench: await upload(payload, 'bench.jpg', 'Women sitting together on a bench, chatting outdoors'),
  }
  log('media ready')

  // ---- Globals ---------------------------------------------------------------
  const home = await payload.findGlobal({ slug: 'home-page' })
  if (!home.slides?.length) {
    await payload.updateGlobal({
      slug: 'home-page',
      data: {
        autoplaySeconds: 6,
        slides: [
          {
            eyebrow: 'Drop-in at the hub',
            title: 'Together, no one has to face it alone.',
            body: 'A warm space, a friendly face and practical help, open to everyone in our community. Come as you are — leave with a plan.',
            image: img.plan,
          },
          {
            eyebrow: 'Our volunteers',
            title: 'Neighbours helping neighbours.',
            body: 'Local people give their time every week to listen, guide and get things done. Every hand makes the circle stronger.',
            image: img.friends,
          },
          {
            eyebrow: 'Community events',
            title: 'A hub that belongs to all of us.',
            body: 'Workshops, family days and get-togethers that bring the whole community through our doors.',
            image: img.celebration,
          },
        ],
        steps: [
          { title: 'Come in', body: 'Drop in during opening hours, or call ahead if you’d prefer a quiet time.' },
          { title: 'Talk to us', body: 'A volunteer listens, without judgement, to what’s going on for you.' },
          { title: 'Leave with a plan', body: 'We work out your next step together, and we’re here when you come back.' },
        ],
        visitImage: img.meeting,
      },
    })
    log('home page')
  }

  const about = await payload.findGlobal({ slug: 'about-page' })
  if (!about.values?.length) {
    await payload.updateGlobal({
      slug: 'about-page',
      data: {
        intro:
          'Together We Can Support (TWCS) brings local people, volunteers and partners together so that no one in our community has to face life’s challenges alone.',
        heroImage: img.meeting,
        storyImage: img.friends,
        purpose: 'To bring people together so that no one in our community has to face life’s challenges alone.',
        whatWeDo:
          'We run a community hub where people meet to give and receive practical support: advice, friendship, skills and a warm welcome.',
        promise: 'Whoever walks through our door is met with respect, real help, and a community that shows up.',
        cicText: [
          {
            paragraph:
              'TWCS is a Community Interest Company (CIC). A CIC is a business that exists to benefit a community, rather than to make money for owners or shareholders.',
          },
          {
            paragraph:
              'That shapes everything we do. Any surplus we make, from room hire, contracts or partnerships, goes back into the hub and the people it serves. We report every year on how we’ve delivered for our community.',
          },
        ],
        values: [
          { name: 'Unity', colour: 'teal', short: 'stronger side by side.', description: 'We are stronger side by side. Every programme, partner and volunteer pulls in the same direction.' },
          { name: 'Warmth', colour: 'amber', short: 'people are welcomed, not processed.', description: 'People are welcomed, not processed. We lead with kindness and make the first step feel easy.' },
          { name: 'Courage', colour: 'coral', short: 'we speak up and take on hard problems.', description: 'We speak up for our community and take on hard problems rather than looking away.' },
          { name: 'Dignity', colour: 'purple', short: 'nobody is defined by the help they need.', description: 'Support is offered with respect. Nobody is defined by the help they need.' },
          { name: 'Growth', colour: 'green', short: 'skills, confidence and connections that last.', description: 'We help people move forward, building skills, confidence and connections that last.' },
        ],
        timeline: [
          { year: '[Year]', colour: 'teal', title: 'TWCS starts', body: '[How and why TWCS began — who saw the need, and the first thing you did about it.]' },
          { year: '[Year]', colour: 'amber', title: 'Registered as a CIC', body: '[When Together We Can Support became a Community Interest Company.]' },
          { year: '[Year]', colour: 'coral', title: 'The hub opens its doors', body: '[When and where the hub opened, and the first services it offered.]' },
          { year: '[Year]', colour: 'green', title: 'Growing together', body: '[A recent milestone: a new programme, partner or number of people supported.]' },
        ],
      },
    })
    log('about page')
  }

  const donations = await payload.findGlobal({ slug: 'donations' })
  if (!donations.amounts?.length) {
    await payload.updateGlobal({
      slug: 'donations',
      data: {
        amounts: [
          { label: '[Amount 1]', impact: '[What amount 1 pays for — e.g. a week of hot drinks at drop-in]' },
          { label: '[Amount 2]', impact: '[What amount 2 pays for — e.g. one advice session]' },
          { label: '[Amount 3]', impact: '[What amount 3 pays for — e.g. a month of youth activities]' },
        ],
      },
    })
    log('donations')
  }

  // Saving the global once stores its defaults (address placeholders, hours…).
  const settings = await payload.findGlobal({ slug: 'site-settings' })
  if (!settings.updatedAt) {
    await payload.updateGlobal({ slug: 'site-settings', data: {} })
    log('site settings')
  }

  // ---- Collections ----------------------------------------------------------
  if (await isEmpty(payload, 'support-needs')) {
    const needs = [
      { label: 'Money, forms and letters', colour: 'teal', service: 'Advice and guidance', description: 'Sit down with an advice volunteer who can help with forms, benefits, bills, housing and letters, and point you to specialist services if you need them.', when: 'Advice clinic · Monday and Wednesday', day: 'mon' },
      { label: 'Feeling lonely', colour: 'amber', service: 'Drop-in and friendship', description: 'Pop in for a hot drink and a chat. No forms, no pressure — just friendly people who are glad you came.', when: 'Drop-in café · every weekday', day: 'tue' },
      { label: 'Family and young people', colour: 'coral', service: 'Families and young people', description: 'Activities, homework help and mentoring for young people, plus a space where parents and carers can meet and share.', when: 'Youth club · Tuesday and Thursday', day: 'tue' },
      { label: 'My wellbeing', colour: 'purple', service: 'Wellbeing', description: 'Friendly peer support groups and gentle connections to counselling and health services when you’re ready.', when: 'Wellbeing circle · Wednesday', day: 'wed' },
      { label: 'Finding work', colour: 'green', service: 'Skills and work', description: 'Help with CVs, applications, interview practice and digital skills, with volunteers who’ve been there.', when: 'Job club · Thursday', day: 'thu' },
      { label: 'Something else', colour: 'navy', service: 'Talk to us', description: 'Not sure where to start? That’s fine. Come to drop-in or send us a message and we’ll work it out together.', when: 'Drop-in café · every weekday', day: 'mon' },
    ] as const
    for (const data of needs) await payload.create({ collection: 'support-needs', data: { ...data } })
    log('support options')
  }

  if (await isEmpty(payload, 'sessions')) {
    const sessions = [
      { name: 'Drop-in café', description: 'Tea, toast and a friendly chat.', days: ['mon', 'tue', 'wed', 'thu', 'fri'], startTime: '10:00', endTime: '12:00', colour: 'amber' },
      { name: 'Advice clinic', description: 'Help with forms, money and letters.', days: ['mon'], startTime: '13:00', endTime: '15:00', colour: 'teal' },
      { name: 'Advice clinic', description: 'Help with forms, money and letters.', days: ['wed'], startTime: '11:00', endTime: '13:00', colour: 'teal' },
      { name: 'Youth club', description: 'Games, homework help and mentoring.', days: ['tue', 'thu'], startTime: '16:00', endTime: '18:00', colour: 'coral' },
      { name: 'Wellbeing circle', description: 'A gentle peer support group.', days: ['wed'], startTime: '14:00', endTime: '15:30', colour: 'purple' },
      { name: 'Job club', description: 'CVs, applications and digital skills.', days: ['thu'], startTime: '13:00', endTime: '15:00', colour: 'green' },
      { name: 'Volunteer training', description: 'For new and returning volunteers.', days: ['fri'], startTime: '13:00', endTime: '15:00', colour: 'teal' },
      { name: 'Family morning', description: 'Crafts, games and food for all ages.', days: ['sat'], startTime: '10:00', endTime: '13:00', colour: 'coral' },
    ] as const
    for (const s of sessions) await payload.create({ collection: 'sessions', data: { ...s, days: [...s.days] } })
    log('weekly sessions')
  }

  if (await isEmpty(payload, 'events')) {
    const events = [
      { title: 'Community Open Day', category: 'Community', featured: true, start: at(10, 10), end: at(10, 15), venue: 'At the hub', description: 'Music, food and drumming, and a chance to meet our volunteers and partners. Bring the whole family.', image: img.celebration },
      { title: 'CV and job application workshop', category: 'Skills', start: at(13, 13), end: at(13, 15), description: 'Bring your CV, or start one from scratch, with help from volunteers who work in hiring.' },
      { title: 'Family fun morning', category: 'Family', start: at(17, 10), end: at(17, 13), description: 'Crafts, games and storytelling for children, with tea and a chat for the grown-ups.' },
      { title: 'Looking after your wellbeing', category: 'Wellbeing', start: at(21, 14), end: at(21, 15, 30), description: 'A relaxed group session on stress, sleep and where to find support.' },
      { title: 'Phones and online services made easy', category: 'Skills', start: at(24, 10), end: at(24, 12), description: 'Get confident with your phone, email and online forms at your own pace.' },
      { title: 'Volunteer welcome evening', category: 'Community', start: at(28, 17), end: at(28, 19), description: 'Thinking of volunteering? Come and meet the team and hear about the roles.' },
    ] as const
    for (const e of events) await payload.create({ collection: 'events', data: { ...e } })
    log('sample events')
  }

  if (await isEmpty(payload, 'team-members')) {
    const team = [
      { group: 'staff', colour: 'teal', role: 'Hub Manager', bio: 'Leads the hub day to day and makes sure everyone is welcomed and well looked after.' },
      { group: 'staff', colour: 'amber', role: 'Advice Coordinator', bio: 'Runs our advice clinics and trains the volunteers who help with forms and letters.' },
      { group: 'staff', colour: 'coral', role: 'Volunteer Coordinator', bio: 'Recruits, trains and supports our volunteers, from first visit to first shift.' },
      { group: 'staff', colour: 'purple', role: 'Youth and Families Worker', bio: 'Plans youth club, family mornings and mentoring for young people.' },
      { group: 'staff', colour: 'green', role: 'Wellbeing Lead', bio: 'Hosts the wellbeing circle and links people to specialist health services.' },
      { group: 'staff', colour: 'navy', role: 'Community Engagement Officer', bio: 'Builds partnerships and makes sure the whole community knows we’re here.' },
      { group: 'board', colour: 'teal', role: 'Chair of the Board', bio: 'Leads the board of directors and keeps TWCS true to its community purpose.' },
      { group: 'board', colour: 'amber', role: 'Director, Finance', bio: 'Oversees our finances and makes sure every surplus goes back into the community.' },
      { group: 'board', colour: 'green', role: 'Director', bio: '[Short line about this director’s background and what they bring.]' },
      { group: 'board', colour: 'purple', role: 'Director', bio: '[Short line about this director’s background and what they bring.]' },
    ] as const
    for (const t of team) await payload.create({ collection: 'team-members', data: { name: '[Full name]', ...t } })
    log('team')
  }

  if (await isEmpty(payload, 'volunteer-roles')) {
    const roles = [
      { title: 'Welcome host', colour: 'teal', description: 'Greet people at the door, make a drink and help them feel at home.', commitment: '[x] hours a week' },
      { title: 'Advice buddy', colour: 'amber', description: 'Sit with someone and help them through a form, a call or a letter.', commitment: '[x] hours a week' },
      { title: 'Activities helper', colour: 'coral', description: 'Help run sessions for families and young people.', commitment: '[x] hours a month' },
      { title: 'Skills mentor', colour: 'green', description: 'Share what you know: CVs, computers, cooking, confidence.', commitment: 'Flexible' },
    ] as const
    for (const r of roles) await payload.create({ collection: 'volunteer-roles', data: { ...r } })
    log('volunteer roles')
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
