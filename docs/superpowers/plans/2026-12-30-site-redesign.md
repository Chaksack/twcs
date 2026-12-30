# TWCShub site redesign Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the live Nuxt site and Payload content model with the canvas design "TWCShub website — corporate" (7 pages, desktop and mobile).

**Architecture:** Payload gets a reshaped content model (new collections and globals, old ones dropped) in one migration, seeded with the canvas content. Nuxt keeps its `/api/cms/*` read routes and `/api/forms/*` write routes; every page, the header and footer, and the global CSS are rebuilt from the canvas artboards. One responsive site: Desktop artboards at ≥ 960 px, Mobile artboards below.

**Tech Stack:** Nuxt 4, Vue 3, Vitest; Payload 3.96 (Next 16), Postgres, Lexical rich text, Vercel Blob.

**Spec:** `docs/superpowers/specs/2026-12-30-site-redesign-design.md`

**Visual source of truth:** the canvas artboards, local copies at
`/private/tmp/claude-501/s/716376950456/scratchpad/twcs-canvas/project/*.dc.html` (re-read from the canvas with `read_file` if the scratchpad was cleared). Each page task names its Desktop and Mobile artboard; copy its text, order, colours, sizes and behaviour from there.

**Commits:** the owner has not asked for commits. Do not commit; leave the work in the tree. (Replace "verify" steps with commits only if they ask.)

## Global Constraints

- Site name: **TWCShub** (full name "TWCShub, Together We Can Support"; legal "Together We Can Support CIC").
- Font: Plus Jakarta Sans 500/600/700/800. Tokens: navy `#1B2A41`, teal `#0E7C7B`, teal hover `#0A5C5B`, footer `#142033`, grey band `#F6F7F9`, body `#4A5568`, muted `#5B6474`, rule `#E3E7EE`, input border `#D5DBE4`, on-navy text `#C9D1DD`; accents amber `#F2A541`, coral `#E4572E`, purple `#7B3F8C`, green `#3F8F4E`, orange `#C2410C`; stripe = teal, amber, coral, purple, green; corners 6 px (buttons, inputs), 8 px (cards); content max-width 1240 px, gutters 32 px desktop / 20 px mobile.
- Breakpoint: 960 px between Desktop and Mobile layouts.
- Placeholders stay as written in the canvas (`[Phone number]`, `[0,000]`…). Never invent facts.
- Touch targets ≥ 44 px, visible focus, `prefers-reduced-motion` respected, real `<button>`/`<a>`/labelled inputs.
- Content an editor would change lives in the CMS; section headings and fixed one-line copy may stay in Vue.
- Inbox data (volunteer-applications, contact-messages, newsletter-signups) is never dropped.
- Brand colour keys (`colourField`): teal, amber, coral, purple, green, navy; add `orange` (`#C2410C`).

## Review Focus

1. **Empty CMS lists** (no events, posts, vacancies, releases, partners): each section shows the canvas's empty wording or hides, never a broken layout. Test: unit tests for `upcomingEvents([])`, `newsItems([], [])`; page smoke run with an empty DB in Task 13.
2. **Post body HTML**: an editor's rich text must render safely (escaped text, no script). Test in Task 2 (`bodyHtml` escapes `<script>`).
3. **Phone width 360–390 px**: no horizontal scroll on any page. Check in Task 13 with `document.documentElement.scrollWidth <= innerWidth` per route.
4. **Old links**: `/get-involved`, `/get-involved#volunteer`, `/contact` must land on the right place (301). Test in Task 5 (route rules) and Task 13 (curl).
5. **Unknown post slug** `/blog/nope` returns a real 404 page, not a crash. Test in Task 10.

---

## Stage 1: CMS

### Task 1: Copy the canvas's images and logo into the repo

**Files:**
- Create: `cms/src/seed/assets/{pantry,bunting,support,seniors,family,kitchen,skills}.jpg` (canvas blob ids in Blog.dc.html's `I` map: pantry `c2de88f7…`, bunting `7f473436…`, support `91617822…`, seniors `a2268e2a…`, family `e6b4f1d9…`, kitchen `cbc68628…`, skills `58013ab6…`)
- Create: `web/public/images/twcshub-mark.png` (blob `f8fb6ec9…`), `web/public/images/twcshub-wordmark.png` (blob `512ebcae…`), plus a light wordmark variant if the footer uses a different blob (check Main.dc.html footer `<img>`).
- Delete: `cms/src/seed/assets/{hero-plan,friends,celebration,meeting,bench}.jpg`, `web/public/images/{bench.jpg,wordmark.svg,wordmark-light.svg,logo-mark.png,logo-mark-light.png}` once nothing references them (Task 13 greps).

- [ ] **Step 1:** Read each blob with `read_asset` (slug `dc651984-5d8f-4ece-88fc-a9e94c3402ab`) and save under the paths above. Keep the original format; convert to JPEG only if a photo arrived as something else.
- [ ] **Step 2: Verify:** `file cms/src/seed/assets/*.jpg web/public/images/twcshub-*` reports image data for each.

### Task 2: Reshape the content model

**Files:**
- Create: `cms/src/collections/{Programmes,Posts,PressReleases,Coverage,BrandAssets,Vacancies}.ts`, `cms/src/globals/MediaPage.ts`, `cms/src/lib/postHtml.ts`
- Modify: `cms/src/collections/{Events,TeamMembers,Reports,Submissions}.ts`, `cms/src/globals/{HomePage,AboutPage,SiteSettings}.ts`, `cms/src/fields/colour.ts`, `cms/src/payload.config.ts` (also `meta.titleSuffix: ' · TWCShub admin'`)
- Delete: `cms/src/globals/Donations.ts`, `cms/src/collections/{SupportNeeds,Sessions,VolunteerRoles}.ts`, `cms/src/migrations/20261230_132733_volunteer_form_fields.{ts,json}` (and its `index.ts` entry)
- Create: `cms/src/migrations/<timestamp>_redesign.{ts,json}` (generated)
- Test: `cms/tests/int/api.int.spec.ts`

**Interfaces (Produces, read by Tasks 3–4):**

Collections (all `access.read: anyone` unless noted; `orderable: true` where marked ⇅):
- `programmes` ⇅: `title` text req, `description` textarea req, `schedule` text (e.g. "Mon and Wed, [10:00–13:00]"), `colour` (colourField).
- `posts`: `title` req, `slug` text unique req (`beforeValidate` hook: slugify title when empty), `category` select req: Community, Advice, Skills, Families, Wellbeing, Volunteering, News; `excerpt` textarea req; `image` upload; `imageCaption` text; `body` richText (Lexical with `BlocksFeature` blocks `pullQuote {quote, attribution}` and `stats {items[]: {value, label}}`, plus `UploadFeature`); `bodyHtml` text, `virtual: true`, `afterRead` → `postHtml(body)`; `author` text; `authorRole` text; `authorBio` textarea; `publishedAt` date req (default now); `readMinutes` number (blank → computed on the web from bodyHtml at 200 wpm); `featured` checkbox; `callout` group `{title, text, linkLabel, linkUrl}`. Public read limited to `publishedAt <= now` (`read: () => ({ publishedAt: { less_than_equal: new Date().toISOString() } })`, logged-in users see all).
- `press-releases`: `title` req, `date` date req, `summary` textarea req, `url` text, `file` upload (PDF).
- `coverage`: `outlet` req, `outletType` text, `headline` req, `date` date, `url` text.
- `brand-assets` ⇅: `kind` select req (`resource` | `photo`), `title` req, `details` text (e.g. "SVG, PNG · Full colour, navy, white"), `file` upload req.
- `vacancies`: `title` req, `hours` text, `summary` textarea, `closingDate` date, `url` text.
- `events`: categories become Community, Skills, Family, Wellbeing, Partner briefing; add `cost` text, `registrationUrl` text. Keep the rest.
- `team-members` ⇅: `group` options `leadership` (Senior leadership), `staff` (Delivery team), `board` (Board of directors); add `area` text (e.g. "Advice and guidance" / "[Professional background]" for board) and `email` email.
- `reports` ⇅: add `kind` select req default `report` (`report` | `policy`); file mime filter unchanged.
- `volunteer-applications`: replace unreleased `roles` with `programmes` (relationship → programmes, hasMany, label "Would like to help with"); keep the other fields added earlier.

Globals:
- `site-settings`: keep address/contact/hours/legal tabs; impact tab = `peopleSupported` "[0,000]", `figuresYear` "[year]", `volunteers` "[000]", `partnerOrganisations` "[00]", `surplusReinvested` "100%" (drop `volunteerHours`); add `summary` textarea (footer line), press tab `pressName`, `pressRole`, `pressEmail`, `pressPhone`; venue tab `hireRates` text "Rates from [amount] per [hour].", `rateCard` upload.
- `home-page`: `heroEyebrow`, `heroTitle`, `heroBody`, `heroImage` upload; `approachImage` upload; `approach` array `{title, body}` (4); `quote` group `{text, name, role}`; `volunteerBenefits` array `{text}`. Drop `slides`, `autoplaySeconds`, `steps`, `visitImage`.
- `about-page`: keep `intro`, `heroImage`, `purpose` (label "Our mission"), `whatWeDo` (label "Our vision"), `promise`, `cicText` (label "Who we are"), `values` (`description` no longer required), `timeline` (label "Milestones"); add `atAGlance` array `{label, value}`, `governance` textarea; drop `storyImage`.
- `media-page` (new): `boilerplate` textarea ("About TWCShub" approved description), `mediaKit` upload (ZIP).

`cms/src/lib/postHtml.ts`: `export function postHtml(body: SerializedEditorState | null | undefined): string` using `convertLexicalToHTML` from `@payloadcms/richtext-lexical/html` with block converters: `pullQuote` → `<blockquote class="pull"><p>…</p><cite>…</cite></blockquote>`, `stats` → `<div class="stats"><div><strong>value</strong><span>label</span></div>…</div>`, values escaped.

- [ ] **Step 1: Write the failing tests** in `cms/tests/int/api.int.spec.ts`:
  - `it.each(['programmes','posts','press-releases','coverage','brand-assets','vacancies','events','team-members','reports','partners'])('lets the public read %s')` → `payload.find({ collection, overrideAccess: false })` resolves.
  - keep "hides %s from the public" for the three inbox collections.
  - `it('hides posts dated in the future from the public')`: create a post with `publishedAt` tomorrow (overrideAccess), public `find` by its slug returns 0 docs, then delete it.
  - `it('slugifies a post title and renders its body safely')`: create post title "Hello, World!" with a paragraph text `<script>x</script>`; expect `slug === 'hello-world'` and `bodyHtml` contains `&lt;script&gt;` and not `<script>`.
- [ ] **Step 2: Run** `cd cms && pnpm test` → the new tests FAIL (unknown collections).
- [ ] **Step 3: Implement** the collections, globals and `postHtml` above; register them in `payload.config.ts`; remove the deleted ones; delete the unreleased volunteer migration and its index entry.
- [ ] **Step 4: Run** `pnpm generate:types && npx tsc --noEmit -p . && pnpm test` → PASS (tests run against a scratch database: `createdb twcs_redesign` once, then `DATABASE_URL=…/twcs_redesign`, so the owner's local data is untouched).
- [ ] **Step 5: Generate the migration:** `pnpm migrate:create redesign < /dev/null`. If drizzle asks about renames, there should be none (no field renames above); if it does, answer "create column" for every prompt. Verify the generated SQL drops only `donations*`, `support_needs*`, `sessions*`, `volunteer_roles*`, `home_page_slides`, `home_page_steps` and removed columns, and never an inbox table. Then `DATABASE_URL=…/twcs_redesign_mig pnpm payload migrate` on an empty database → all migrations apply.

### Task 3: Seed the canvas content

**Files:**
- Modify: `cms/src/seed/index.ts`, `cms/scripts/push-content.mjs`

**Interfaces:** Consumes Task 2's slugs and fields; Task 1's assets.

- [ ] **Step 1: Rewrite the seed** so that, idempotently:
  - media: the seven photos with the canvas alt texts (Blog.dc.html `A` map; kitchen = "Volunteers carrying crates of food in a community kitchen", skills = "Women working together at a creative skills workshop").
  - globals: fill each field only when it is empty (per-field, not per-global), with the canvas copy: home (Main.dc.html hero, approach, quote, volunteer benefits; hero image pantry, approach image seniors), about (About.dc.html; hero image kitchen), site settings (top bar, footer summary, figures, press, hire), media page (Media.dc.html boilerplate).
  - collections when empty: 6 programmes (MHome.dc.html `PR` list with schedules; colours teal, green, orange, purple, amber, navy), 6 events (Events.dc.html `evs`, dated 7–60 days ahead; Open Day `featured`, cost "Free · all welcome") plus 3 past events (Events.dc.html "Past events"), 10 team members (Team.dc.html), 6 partners "Partner logo" placeholders (name "[Partner name]"), 2 reports + 3 policies (About.dc.html "Reports and policies"; reuse one placeholder PDF generated by the seed if no file exists), 10 posts (BlogPost.dc.html as the featured post with full body incl. pull quote and stats; the 9 in Blog.dc.html `P` with one-paragraph bodies), 5 press releases, 3 coverage items, 4 brand resources + 6 photos (Media.dc.html), no vacancies.
  - website API user unchanged; log line says `NUXT_PAYLOAD_API_KEY`.
- [ ] **Step 2:** In `push-content.mjs`, replace `support-needs`, `sessions`, `volunteer-roles`, `donations` with the new collections/globals (`programmes`, `posts`, `press-releases`, `coverage`, `brand-assets`, `vacancies`, `media-page`), keeping its upload handling.
- [ ] **Step 3: Verify:** `DATABASE_URL=…/twcs_redesign pnpm seed` twice; second run creates nothing new (log), and `curl localhost:3001/api/posts?limit=0` shows `totalDocs: 10` with the dev server on that database.

## Stage 2: Website foundation

### Task 4: Data layer

**Files:**
- Modify: `web/shared/types/cms.ts`, `web/server/api/cms/{site,home,about,events,team}.get.ts`
- Create: `web/server/api/cms/{blog,media}.get.ts`, `web/server/api/cms/posts/[slug].get.ts`, `web/server/api/calendar.ics.get.ts`, `web/shared/utils/content.ts`
- Delete: `web/server/api/cms/get-involved.get.ts`
- Test: `web/tests/content.test.ts`

**Interfaces (Produces):** types `Programme {id,title,description,schedule,colour}`, `Post {id,slug,title,category,excerpt,image,imageCaption,bodyHtml,author,authorRole,authorBio,publishedAt,readMinutes,featured,callout}`, `PressRelease`, `Coverage`, `BrandAsset`, `Vacancy`, `Report {id,title,kind,url,size,updatedAt}`, page payloads `HomeData`, `AboutData`, `EventsData`, `TeamData`, `BlogData {featured: Post|null, posts: Post[]}`, `MediaData`, extended `SiteSettings`. Pure helpers in `shared/utils/content.ts`:
- `brandHex(colour: BrandColour): string` (teal `#0E7C7B`, amber `#F2A541`, coral `#E4572E`, purple `#7B3F8C`, green `#3F8F4E`, orange `#C2410C`, navy `#1B2A41`)
- `eventBadge(iso: string, tz: string): { mon: string; day: string }` → e.g. `{ mon: 'MAR', day: '14' }`
- `upcomingEvents<T extends {start: string}>(events: T[], now: Date): T[]` (start ≥ now, ascending) and `pastEvents(…)` (descending)
- `newsItems(events: CmsEvent[], posts: Post[], now: Date): NewsItem[]` → next upcoming event (tag "Event") then the latest posts (tag = category), 3 items max
- `readMinutes(post: Pick<Post,'readMinutes'|'bodyHtml'>): number` (explicit value, else words/200 rounded up, min 1)
- `withHeadingIds(html: string): { html: string; toc: { id: string; text: string }[] }` (adds slug ids to `<h2>`)
- `filterPosts(posts: Post[], category: string, query: string): Post[]` ("All" = no category filter; query matches title + excerpt, case-insensitive)
- `fileSize(bytes?: number): string` → "PDF · 1.2 MB"-style label, '' when unknown

- [ ] **Step 1: Write failing tests** in `web/tests/content.test.ts` for each helper, including: `upcomingEvents([] , now)` → `[]`; `newsItems([], [], now)` → `[]`; `eventBadge('2027-03-14T10:00:00Z','Europe/London')` → `{mon:'MAR',day:'14'}`; `withHeadingIds('<h2>Why peer support?</h2>')` → id `why-peer-support`, toc length 1; `filterPosts` by "Advice" and by query "winter"; `readMinutes({bodyHtml: 'word '.repeat(401)})` → 3.
- [ ] **Step 2: Run** `cd web && pnpm test` → FAIL.
- [ ] **Step 3: Implement** the helpers, types and routes (`cachedCms`, `toImg`, as today). `posts/[slug]` returns 404 via `createError({ statusCode: 404 })` when not found, plus 3 related posts (same category first). `calendar.ics` returns all upcoming events as one VCALENDAR (reuse the `[id]` route's escaping; move `icsDate`/`esc` into `server/utils/ics.ts`).
- [ ] **Step 4: Run** `pnpm test && pnpm typecheck` → PASS (pages may still reference removed types; stub-delete old page imports in Task 5 if typecheck blocks).

### Task 5: Look, header, footer, redirects

**Files:**
- Modify: `web/app/assets/css/main.css` (rewrite), `web/app/layouts/default.vue`, `web/app/components/{SiteHeader,SiteFooter,StripeBar}.vue`, `web/nuxt.config.ts`, `web/app/app.vue`, `web/app/error.vue`, `web/app/utils/brand.ts`
- Create: `web/app/components/TopBar.vue`, `web/app/components/PageHero.vue` (breadcrumb + title + intro band used by About/Events/Team/Blog/Media)
- Delete: `web/app/components/{OpenBadge,DonatePanel,TeamCard}.vue`, `web/app/components/home/{HeroCarousel,SupportFinder,WhatsOn}.vue`, `web/app/pages/{get-involved,contact}.vue`, `web/server/api/forms/contact.post.ts`, unused bits of `web/app/utils/time.ts` and their tests

- [ ] **Step 1:** CSS: the Global Constraints tokens as custom properties; base type (Plus Jakarta Sans, 16/1.6, headings 800, `letter-spacing: -0.02em` on h1/h2 as in the canvas); `.container` (max 1240, gutters), `.btn` variants from the canvas (teal solid, navy outline, white solid, white outline; 6 px, 48–52 px tall), `.card` (8 px, `#E3E7EE` border, hover teal border + shadow), `.eyebrow` (12–13 px, 700, 0.14em, uppercase, teal), field styles (6 px, `#D5DBE4` border, 48 px), `.hs` horizontal scroller (scroll-snap, hidden scrollbar), focus ring, reduced motion.
- [ ] **Step 2:** TopBar (Main.dc.html first band; mobile: "Community Interest Company" + hours only), SiteHeader (logo mark + wordmark, nav About · Programmes (`/#programmes`) · Events · Blog · Media · Our team · Contact (`#contact`), buttons Volunteer (`/#volunteer`) and Get support (`/#programmes`); below 960 px the MHome "Menu" button toggles the stacked nav panel with the two buttons and phone/email; `aria-current="page"` on the active link; closes on route change and Escape), SiteFooter (Main.dc.html footer: summary, Organisation and Get involved link lists, contact block from site settings, stripe, legal line, privacy/accessibility links, photo credit; `id="contact"`).
- [ ] **Step 3:** `nuxt.config.ts`: title "TWCShub — Together We Can Support", theme colour `#1B2A41`; routeRules: `'/get-involved': { redirect: { to: '/#volunteer', statusCode: 301 } }`, `'/contact': { redirect: { to: '/#contact', statusCode: 301 } }`; ISR 300 on `/`, `/about`, `/events`, `/team`, `/blog`, `/blog/**`, `/media`.
- [ ] **Step 4: Verify:** `pnpm typecheck` passes; with both dev servers running, `curl -sI localhost:3000/get-involved` shows `301` and `location: /#volunteer`; `/contact` → `/#contact`.

## Stage 3: Pages

Each page task: build `web/app/pages/<page>.vue` (and small components under `web/app/components/<page>/` where a section has behaviour), from its artboards, fed by the Task 4 route. **Verify** each by opening it in Chrome at 1440 px and at 390 px (iframe method if the window won't shrink) next to the artboard, and fix differences in text, order, spacing, colour or behaviour. `useSeoMeta` title/description from the page's own intro copy.

### Task 6: Home — Main.dc.html, MHome.dc.html
Sections in order: hero (eyebrow, title, body, two buttons "Explore our programmes" → `#programmes`, "Partner with us" → `#partners`, image), impact figures (4, from site settings; label "people supported in {figuresYear}"), programmes (desktop grid of 6 cards with colour icon tile; mobile accordion with schedule, first open), approach (image + 01–04 list + link to `/about#governance`), report band (latest `kind: report`; quote from home-page), partners (logos or name tiles; mobile scroller), latest news (`newsItems`, 3 cards; mobile scroller; "View all news" → `/blog`), volunteer section (Task 12's form), footer.

### Task 7: About — About.dc.html, MAbout.dc.html
PageHero; mission/vision/promise row; who we are + "At a glance" list; values (5 hands, colours teal, amber, coral, purple, green); milestones timeline; governance (`id="governance"`, "Meet the board" → `/team`, "Contact the chair" → `#contact`, reports and policies list with `fileSize`); team teaser.

### Task 8: Events — Events.dc.html, MEvents.dc.html
PageHero with "Subscribe to the calendar" (`/api/calendar.ics`) and "Hire our space" (`#hire`); featured event panel (date, time, venue default "TWCShub, {streetAddress}", cost); upcoming list with category filter (All, Community, Skills, Family, Wellbeing, Partner briefing) and count text ("6 events scheduled" / "2 events · Skills"); each row: `eventBadge`, tag colour (Community teal, Skills green, Family orange, Wellbeing purple, Partner briefing navy), time, venue, title, description, button. **Register button:** links to `registrationUrl` when set ("Register", opens new tab); otherwise "Add to calendar" → `/api/calendar/{id}`. Empty list: "No upcoming events in this category." Past events (3 latest); venue hire band (site settings `hireRates`, "Enquire about hire" → `#contact`, "Download rate card" when `rateCard` set).

### Task 9: Team — Team.dc.html, MTeam.dc.html
PageHero; group tabs (Everyone, Leadership, Programme staff, Board of directors) filtering sections; leadership cards with bio and "Contact {first name} →" (mailto when `email` set, else `#contact`); delivery team grid (role + area); board grid ("How we are governed →" → `/about#governance`); vacancies (list, or "There are no vacancies at present." + text); volunteer call ("Explore volunteer roles" → `/#volunteer`). Headshot placeholder tile when no photo.

### Task 10: Blog and post — Blog.dc.html, MBlog.dc.html, BlogPost.dc.html, MPost.dc.html
`/blog`: PageHero; featured post band; category chips (All + the 7 categories), search input, count "Showing n of m articles", 6 cards then "Load more articles" (+3), empty state "No articles match / Try another topic or search term."; newsletter band (restyled `NewsletterForm`, posting to `/api/forms/newsletter` as today).
`/blog/[slug]`: breadcrumb, category, read time, title, excerpt, author line, image + caption; article from `withHeadingIds(bodyHtml)` with styles for `blockquote.pull` and `.stats`; sidebar "In this article" (toc links), Share (Copy link via `navigator.clipboard.writeText` in a click handler with "Link copied" state; Email `mailto:?subject=…&body=…`; LinkedIn and Facebook share URLs), "Need support?" box (site settings hours/phone; "Get support" → `/#programmes`); callout box when set; topics; author box ("Meet the team →" → `/team`); related stories (3); newsletter. **Test (Review Focus 5):** `curl -s -o /dev/null -w '%{http_code}' localhost:3000/blog/nope` → `404`, and the error page renders in the new style.

### Task 11: Media centre — Media.dc.html, MMedia.dc.html
PageHero with press enquiries box (site settings press fields) and image; press releases with year filter (All + years from dates, newest first), each with "Read" (url) and "PDF" (file) when present; coverage cards; editor facts (media-page boilerplate, "Copy description" button with copied state; key facts from site settings + programme count; link to latest report); brand resources (`kind: resource`, "Download full media kit (ZIP)" when `mediaKit` set) and photo library (`kind: photo`, Download links); press contact band.

## Stage 4: Forms and clean-up

### Task 12: Volunteer form uses programmes; newsletter restyle

**Files:** Modify `web/app/components/VolunteerForm.vue`, `web/server/api/forms/volunteer.post.ts`, `web/shared/utils/volunteer.ts`, `web/tests/volunteer.test.ts`, `web/app/components/home/NewsletterForm.vue` (move to `web/app/components/NewsletterForm.vue`).

- [ ] **Step 1: Failing test:** `VolunteerSignup` field `programmes: string[]` replaces `roles`; update `volunteer.test.ts` if it references `roles` (it currently doesn't; add `it('lists the design\'s availability labels')` expecting the three labels in order).
- [ ] **Step 2:** Form props `programmes: Programme[]`; markup and copy exactly as the canvas volunteer section (left column heading, body, 3 benefits from home-page, partnership link; right column white card form) in the new CSS; endpoint validates ids against `/programmes` and saves `programmes`. Thank-you text: "We’ve received your sign-up. Our volunteer coordinator will be in touch within {site.replyTime} to arrange a friendly chat and your induction."
- [ ] **Step 3: Verify:** `pnpm test`; local POST with two programme ids, one fake id and consent → saved record lists the two programme titles.

### Task 13: Clean-up and full check

- [ ] **Step 1:** `grep -rn "TWCS\b\|get-involved\|donat\|Donat\|support-needs\|sessions\|volunteer-roles\|HeroCarousel\|OpenBadge" web/app web/server web/shared cms/src --include=*.{vue,ts}` → only intended hits (e.g. "Together We Can Support CIC"); fix the rest. Remove unreferenced images (Task 1 list).
- [ ] **Step 2:** README: name, page list, CMS sections (new collections, removed Donations), the redirect note, reseed/push instructions.
- [ ] **Step 3:** `cd cms && pnpm test && npx tsc --noEmit -p .`; `cd web && pnpm test && pnpm typecheck` → all pass.
- [ ] **Step 4:** Fresh database run: seed, start both servers; every route (`/`, `/about`, `/events`, `/team`, `/blog`, a post, `/media`) returns 200; `/blog/nope` 404; redirects 301; volunteer and newsletter forms save (then delete the test records).
- [ ] **Step 5:** Empty-list check (Review Focus 1): temporarily point the web at a CMS database with only globals seeded; every page renders without errors.
- [ ] **Step 6:** Chrome pass at 1440 px and 390 px for every page against its artboards; `document.documentElement.scrollWidth <= innerWidth` on each at 390 px.
- [ ] **Step 7:** Report to the owner: what changed, the migration's drops, deploy order (CMS first, then seed or push content, then web), anything that differs from the canvas and why.
