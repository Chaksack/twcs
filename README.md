# TWCShub (Together We Can Support) · Website

Two apps, both hosted on Vercel:

| Folder | What | Tech | Local URL |
| --- | --- | --- | --- |
| `web/` | The public website | Nuxt 4 | http://localhost:3000 |
| `cms/` | Content editing (admin) | Payload CMS 3 (Next.js) + Postgres | http://localhost:3001/admin |

The website reads content from the CMS's REST API. Pages are rendered on Vercel and
refreshed in the background every 5 minutes (ISR), so edits in the CMS show up on the site
within a few minutes, without redeploying.

```
Visitor ──▶ web (Nuxt, Vercel) ──/api/cms/*──▶ cms (Payload, Vercel) ──▶ Neon Postgres
                    │                                   └──────────────▶ Vercel Blob (photos, PDFs)
                    └──/api/forms/* (API key)──▶ cms  (volunteer and newsletter inbox)
```

## Pages

| Path | What |
| --- | --- |
| `/` | Home: hero, programmes, approach, partners, news, volunteer sign-up form |
| `/about` | Mission and vision, who we are, values, milestones, governance and reports |
| `/events` | Featured event, upcoming events with filters, past events, venue hire; `/api/calendar.ics` is the subscribable calendar |
| `/team` | Leadership, delivery team, board of directors, vacancies |
| `/blog` and `/blog/<slug>` | Stories with topic filter and search; full articles with contents, share links and related stories |
| `/media` | Press releases, coverage, approved description, key facts, brand and photo downloads, press contact |

Contact details live in the footer (`#contact`) on every page. Old links redirect permanently:
`/get-involved` → `/#volunteer` and `/contact` → `/#contact`.

## What editors can change (CMS)

- **Pages → Home page:** hero text and photo, “Our approach” steps and photo, the quote, volunteer benefits
- **Pages → About page:** intro, mission, vision, “Who we are”, values, milestones, at-a-glance facts, governance
- **Pages → Media page:** the approved description for editors and the media kit ZIP
- **Content:** programmes, events, blog posts (rich text with pull quotes, stats and photos), team members and vacancies, partners, reports and policies (PDFs), press releases, coverage, brand assets and press photos, media
- **Settings → Site settings:** address, phone, email, opening hours, impact numbers, press contact (including the out-of-hours number), venue hire rates and rate card, legal footer
- **Inbox:** volunteer applications, contact messages (kept from the old site), newsletter sign-ups

Lists marked “Drag to reorder” can be reordered in the admin. A blog post is hidden from the site until its
published date.

Section headings and short fixed copy live in the Vue pages in `web/app/pages/`.

## Run locally

Requires Node 22.23+/24.22+ (Payload's requirement), pnpm, and a local Postgres.

```bash
# 1. CMS
cd cms
cp .env.example .env            # set DATABASE_URL and PAYLOAD_SECRET
pnpm install
SEED_ADMIN_EMAIL=you@example.org SEED_ADMIN_PASSWORD=choose-one pnpm seed
pnpm dev                        # http://localhost:3001/admin
```

The seed loads all the content from the design (placeholders in `[brackets]` included) and
prints an API key for the website. It only fills things that are empty, so it is safe to re-run.

```bash
# 2. Website (new terminal)
cd web
cp .env.example .env            # set NUXT_PAYLOAD_API_KEY to the key the seed printed
pnpm install
pnpm dev                        # http://localhost:3000
```

Tests: `pnpm test` in each folder. Type-check the site with `pnpm typecheck`.

## Deploy to Vercel

Push this repository to GitHub, then create **two Vercel projects** from it.

### 1. CMS project

1. New Project → import the repo → **Root Directory: `cms`** (framework: Next.js).
2. Storage tab → add **Neon (Postgres)** and **Blob**. This adds `DATABASE_URL` and `BLOB_READ_WRITE_TOKEN`.
   Use the *pooled* Neon connection string for `DATABASE_URL`.
3. Environment variables:
   - `PAYLOAD_SECRET`: a long random string (`openssl rand -hex 32`)
   - `PAYLOAD_PUBLIC_SERVER_URL`: the CMS URL, e.g. `https://cms-murex-two.vercel.app`
   - `WEB_URL`: the website URL, e.g. `https://web-sand-eight-sl8atbhfbr.vercel.app` (or your domain)
4. Deploy. The build runs `payload migrate` first (see `cms/vercel.json`), which creates the tables.
5. Load the starting content into production from your machine:
   ```bash
   cd cms
   DATABASE_URL="<neon url>" BLOB_READ_WRITE_TOKEN="<token>" PAYLOAD_SECRET="<same secret>" \
   PAYLOAD_PUBLIC_SERVER_URL="https://cms-murex-two.vercel.app" \
   SEED_ADMIN_EMAIL=you@example.org SEED_ADMIN_PASSWORD=choose-one pnpm seed
   ```
   Keep the API key it prints. (Or skip the seed, create your admin at `/admin`, and add a user
   with **Enable API key** ticked for the website.)

   **Or copy your local content instead** (photos included), through the CMS's API. In the live
   admin, open your user, tick **Enable API key**, save, and put the key in `cms/.env.push.local`
   as `TARGET_API_KEY=…` (git-ignored). Then, with the local CMS running:
   ```bash
   cd cms
   set -a; . ./.env.push.local; set +a
   TARGET_URL=https://cms-murex-two.vercel.app WEBSITE_KEY_FILE=.website-key.local \
     node scripts/push-content.mjs
   ```
   It skips lists that already have entries on the live CMS, overwrites the pages and settings,
   and writes a fresh API key for the website user to the file (`NUXT_PAYLOAD_API_KEY`).

### 2. Website project

1. New Project → same repo → **Root Directory: `web`** (framework: Nuxt).
2. Environment variables:
   - `NUXT_PAYLOAD_URL`: the CMS URL, e.g. `https://cms-murex-two.vercel.app`
   - `NUXT_PAYLOAD_API_KEY`: the website user's API key
   - `NUXT_PUBLIC_SITE_URL`: the website URL
3. Deploy, then add your domain under Settings → Domains (and update `WEB_URL` on the CMS).

## Changing the content model

Edit the collections in `cms/src/collections` or globals in `cms/src/globals`, then:

```bash
cd cms
pnpm generate:types
pnpm migrate:create describe-the-change   # commit the new file in src/migrations
```

Locally the database schema updates itself in dev mode. Production applies the migration on the next deploy.

## Upgrading the live site to the redesign

The redesign ships one migration, `cms/src/migrations/20261230_140153_redesign.ts`. It **drops** the old
Donations settings and the Sessions, Support needs and Volunteer roles lists (with their data), and the home
page's slideshow and steps. It keeps every inbox (volunteer applications, contact messages, newsletter
sign-ups), plus events, team members, partners, reports and media.

Deploy in this order:

1. **CMS first.** The build runs `payload migrate`, which applies the migration.
2. **Content.** Run the seed against production (as in “Deploy to Vercel” above), or push your local content
   with `scripts/push-content.mjs`. The seed only fills what is empty: it adds programmes, posts, press
   releases, coverage and brand assets, and fills empty page and settings fields. Lists that already have
   entries (events, team, partners, reports) are left as they are, so check team groups (Leadership,
   Programme staff, Board) and event categories in the admin.
3. **Website last.**

## Before launch

- Replace every `[placeholder]` in the CMS: address, phone, numbers, team names and headshots, milestone years, press contact.
- Replace the sample events, blog posts, press releases, coverage and photos with your own (credit photos as required).
- Upload the venue hire rate card and the media kit ZIP if you have them; their buttons stay hidden until you do.
- Add an email adapter to Payload if you want an email when a form comes in (submissions are in the CMS **Inbox** either way).
- Add a privacy policy URL (Site settings → Legal and footer).
# twcs
