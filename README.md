# TWCS — Together We Can Support · Website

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
                    └──/api/forms/* (API key)──▶ cms  (volunteer, contact, newsletter inbox)
```

## What editors can change (CMS)

- **Pages → Home page:** hero slideshow (photos and text), “How it works” steps, “Visit the hub” photo
- **Pages → About page:** intro, purpose/what we do/promise, “Why a CIC?”, the five values (also used on the home page), story timeline
- **Content:** events, weekly sessions (“What’s on”), support options (“What would help right now?”), team members, volunteer roles, partners, reports (PDFs), media
- **Settings → Site settings:** address, phone, email, opening hours (drives the “Open now” badge), impact numbers, legal footer
- **Settings → Donations:** amounts, what each pays for, and links to your giving pages
- **Inbox:** volunteer applications, contact messages, newsletter sign-ups

Lists marked “Drag to reorder” can be reordered in the admin.

Section headings and short fixed copy (e.g. “What would help right now?”) live in the Vue pages in `web/app/pages/`.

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

## Before launch

- Replace every `[placeholder]` in the CMS: address, phone, numbers, team names and headshots, story years, donation amounts.
- Set the donation page links (Settings → Donations). Until they are set, “Give …” goes to the contact page.
- Replace the sample events with your real programme.
- Add an email adapter to Payload if you want an email when a form comes in (submissions are in the CMS **Inbox** either way).
- Add a privacy policy URL (Site settings → Legal and footer).
# twcs
