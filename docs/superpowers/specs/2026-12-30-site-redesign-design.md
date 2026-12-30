# TWCShub site redesign: make web and CMS match the canvas

Date: 2026-12-30
Design source: Claude canvas "TWCShub website — corporate"
(https://claude.ai/artifact/UDVHUH6ZkodvEWroQnQWkJ), pages **Desktop** (7 artboards, 1440 wide)
and **Mobile** (7 artboards, 390 wide). Local copy of the artboard sources used while building:
the `project/*.dc.html` files read from that canvas.

## Intent

The owner wants the canvas to become the real website, so what they show people is what goes live.
They chose to **replace the live site completely**: its look, pages, navigation, copy, name and
content model, wherever they differ from the canvas.

## Goals

- The Nuxt site (`web/`) renders the canvas's 7 pages, at desktop and phone widths, with the
  canvas's layout, copy, colours, type and behaviour (menu, accordions, filters, scrollers, forms).
- The Payload CMS (`cms/`) holds every piece of content those pages show that an editor would change,
  in collections and globals named after the design's sections, seeded with the canvas's sample
  content (its `[placeholders]` kept for the owner to fill in).
- The site's name is **TWCShub** everywhere (titles, meta, copy, CMS labels).
- Old addresses keep working through redirects.

## Non-goals

- Changing the design itself. Where the canvas is silent (an error state, an empty list), follow its
  style; don't invent new sections.
- Deleting existing inbox data (volunteer applications, contact messages, newsletter sign-ups).
- Deploying. Everything is built and checked locally; the owner deploys.

## Anti-goals

- A site that looks like the canvas at 1440 px but breaks at phone width.
- Copy hard-wired in Vue that an editor would reasonably expect to change (programmes, events, posts,
  team, figures, contact details). Short fixed headings may stay in Vue, as today.
- Fake facts. Placeholders stay as `[placeholders]`, never invented numbers.

## Constraints

- Keep the stack: Nuxt 4 on Vercel with ISR, Payload 3 + Postgres (Neon) + Vercel Blob, the
  `/api/cms/*` read routes and `/api/forms/*` write routes, the website API user.
- Production schema changes go through one Payload migration, applied by the CMS build.
- Accessibility as the canvas draws it: real buttons, links and labelled inputs, 44 px targets,
  visible focus, reduced-motion respected.

## Approaches considered

1. **Rebuild the site in place to the canvas (chosen).** Rewrite the global CSS to the canvas's tokens,
   rewrite each page and the header and footer, add the new pages, reshape the CMS. One codebase,
   one responsive site, existing plumbing reused.
2. **Export the canvas HTML and serve it statically.** Fast to look identical, but nothing would come
   from the CMS. Rejected: defeats the CMS.
3. **Restyle the live pages only.** Keeps the live structure and content model. Rejected: the owner
   asked to replace it completely; the pages, sections and copy differ, not just the style.

## The site

Routes, matching the canvas's navigation (About, Programmes, Events, Blog, Media, Our team, Contact):

| Route | Canvas artboards | Notes |
| --- | --- | --- |
| `/` | Main, MHome | top bar, header, hero with figures, programmes, about strip, report, partners, latest news, volunteer sign-up, footer |
| `/about` | About, MAbout | |
| `/events` | Events, MEvents | featured event, upcoming list with filter, past events, venue hire |
| `/team` | Team, MTeam | leadership, delivery team, board, vacancies, volunteer call |
| `/blog` | Blog, MBlog | featured post, search and category filter, list, newsletter |
| `/blog/[slug]` | BlogPost, MPost | article, related stories, newsletter |
| `/media` | Media, MMedia | releases, coverage, facts, brand assets, press contact |

"Programmes" links to `/#programmes`; "Contact" links to the footer (`#contact`), as in the canvas.

Redirects (301): `/get-involved` → `/#volunteer`, `/get-involved#…` likewise, `/contact` → `/#contact`.

Layout rule: one responsive site. At ≥ 960 px it follows the Desktop artboards; below that it follows
the Mobile artboards (menu button with a drop-down nav, stacked sections, horizontal scrollers,
accordions), with fluid widths in between.

Look: the canvas's tokens. Plus Jakarta Sans; navy `#1B2A41`, teal `#0E7C7B`, footer `#142033`,
grey band `#F6F7F9`, body text `#4A5568`, muted `#5B6474`, rules `#E3E7EE`; accents amber `#F2A541`,
coral `#E4572E`, purple `#7B3F8C` (and the five-colour stripe); 6–8 px corners; content max 1240 px.
Logo and photos: the canvas's own uploads, copied into the repo and the CMS seed.

Forms (all post through the existing `/api/forms/*` routes to the CMS inbox):
- Volunteer sign-up on the home page, as built in the canvas. "What would you like to help with?"
  lists the **programmes** plus "Wherever I'm needed".
- Monthly update (newsletter) on Blog and Blog post.
- The contact form and Contact page go; contact details live in the footer, as in the canvas.

Removed from the site: Get involved page, Contact page, Donate button and panel, hero slideshow,
"What would help right now?", "What's on", "How it works".

## The CMS

Keep and adjust: **Events**, **Team members** (groups: senior leadership, delivery team, board),
**Partners**, **Reports**, **Media**, **Users**, **Site settings** (address, phone, email, hours,
impact figures, legal; name changed to TWCShub), inbox collections.

Add, each seeded from the canvas:
- **Programmes**: title, description, schedule ("when"), colour, order. Used by home programmes,
  footer and the volunteer form.
- **Posts** (blog): title, slug, category, excerpt, body (rich text), image, author, date, featured.
- **Press releases**: title, date, summary, optional file or link.
- **Coverage** (In the news): outlet, headline, date, link.
- **Brand assets**: title, description, file.
- **Vacancies**: title, type/hours, summary, closing date, link.
- **Home page** and **About page** globals reshaped to the canvas's sections (hero text and image,
  about strip, values, milestones, governance), plus a **Media page** global (facts, press contact)
  if the canvas's copy there is editable.

Remove: **Donations** global, **Support needs**, **Sessions**, **Volunteer roles** collections
(placeholder content only; their tables are dropped by the migration).

Volunteer applications: the not-yet-deployed `roles` field becomes `programmes` (relationship to
Programmes). One migration covers the whole content-model change, replacing the unreleased
`20261230_132733_volunteer_form_fields` migration.

The seed fills everything that is empty; `scripts/push-content.mjs` gains the new collections.

## Calls left to the builder

- Exact field lists, where the canvas's content makes them obvious.
- Which short headings stay in Vue rather than the CMS (follow today's rule: section headings and
  fixed copy in Vue; lists, figures, contact details and anything per-item in the CMS).
- Component breakdown and CSS organisation.

## Checking

- Unit tests (web) and integration tests (cms) pass; `nuxt typecheck` and `tsc` pass.
- Local run with a freshly seeded database: every route renders, every form saves to the inbox,
  redirects work.
- Each page compared side by side with its Desktop and Mobile artboard in Chrome.
