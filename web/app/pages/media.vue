<script setup lang="ts">
const { data: media } = await useFetch<MediaData>('/api/cms/media', { key: 'media' })
const { data: site } = await useSite()

const intro =
  'Press releases, coverage and brand resources for journalists, partners and funders. For interviews, comment or filming requests, contact our press team.'
useSeoMeta({ title: 'Media centre', description: intro })

const tz = computed(() => site.value?.timezone || 'Europe/London')
const day = (iso?: string | null) => (iso ? eventDate(iso, tz.value).short : '')

const pressName = computed(() => site.value?.pressName || '[Full name]')
const pressRole = computed(() => site.value?.pressRole || '[Communications role]')
const pressEmail = computed(() => site.value?.pressEmail || '')
const pressPhone = computed(() => site.value?.pressPhone || site.value?.phone || '[phone number]')
const outOfHours = computed(() => site.value?.pressOutOfHours || '')

const releases = computed(() => media.value?.releases ?? [])
const years = computed(() => ['All', ...releaseYears(releases.value)])
const year = ref('All')
const shownReleases = computed(() =>
  releases.value.filter((r) => year.value === 'All' || String(new Date(r.date).getUTCFullYear()) === year.value),
)

const coverage = computed(() => media.value?.coverage ?? [])
const resources = computed(() => (media.value?.assets ?? []).filter((a) => a.kind === 'resource'))
const photos = computed(() => (media.value?.assets ?? []).filter((a) => a.kind === 'photo'))

const facts = computed(() => [
  { value: site.value?.peopleSupported || '[0,000]', label: 'residents supported each year' },
  { value: site.value?.volunteers || '[000]', label: 'active volunteers' },
  { value: site.value?.partnerOrganisations || '[00]', label: 'partner organisations' },
  { value: String(media.value?.programmeCount ?? 0), label: 'core programmes' },
])
const reportLink = computed(() => media.value?.latestReportUrl || '/about#governance')

const copied = ref(false)
async function copyDescription() {
  try {
    await navigator.clipboard.writeText(media.value?.boilerplate ?? '')
    copied.value = true
  } catch {
    copied.value = false
  }
}
</script>

<template>
  <div v-if="media">
    <PageHero title="Media centre" :intro="intro" :image="media.heroImage">
      <div class="press-box">
        <p class="press-box__eyebrow">Press enquiries</p>
        <p class="press-box__name">{{ pressName }}, {{ pressRole }}</p>
        <p class="press-box__contact">
          <a v-if="pressEmail" :href="`mailto:${pressEmail}`">{{ pressEmail }}</a><template v-else>[press email]</template>
          · {{ pressPhone }}
        </p>
      </div>
    </PageHero>

    <section v-if="releases.length" id="releases" class="section">
      <div class="container stack">
        <div class="head head--split">
          <div class="head">
            <p class="eyebrow">Newsroom</p>
            <h2 class="h2">Press releases</h2>
          </div>
          <div v-if="years.length > 2" class="chips years hs" role="group" aria-label="Filter by year">
            <button
              v-for="y in years"
              :key="y"
              type="button"
              class="chip"
              :aria-pressed="year === y"
              @click="year = y"
            >
              {{ y }}
            </button>
          </div>
        </div>
        <div class="releases">
          <article v-for="r in shownReleases" :key="r.id" class="release">
            <p class="release__date">{{ day(r.date) }}</p>
            <div class="release__text">
              <h3 class="release__title">
                <a v-if="r.url || r.fileUrl" :href="r.url || r.fileUrl || undefined" target="_blank" rel="noopener">{{ r.title }}</a>
                <template v-else>{{ r.title }}</template>
              </h3>
              <p class="release__summary">{{ r.summary }}</p>
            </div>
            <div v-if="r.url || r.fileUrl" class="release__actions">
              <a v-if="r.url" :href="r.url" class="release__btn release__btn--read" target="_blank" rel="noopener">
                Read<span class="sr-only">: {{ r.title }} (opens in a new tab)</span>
              </a>
              <a v-if="r.fileUrl" :href="r.fileUrl" class="release__btn" target="_blank" rel="noopener">
                <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M12 3v12" />
                  <path d="m7 10 5 5 5-5" />
                  <path d="M5 21h14" />
                </svg>
                PDF<span class="sr-only">: {{ r.title }}</span>
              </a>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section v-if="coverage.length" id="coverage" class="section section--grey">
      <div class="container stack">
        <div class="head">
          <p class="eyebrow">Coverage</p>
          <h2 class="h2">In the news</h2>
        </div>
        <div class="coverage">
          <component
            :is="c.url ? 'a' : 'div'"
            v-for="c in coverage"
            :key="c.id"
            :href="c.url || undefined"
            :target="c.url ? '_blank' : undefined"
            :rel="c.url ? 'noopener' : undefined"
            class="card cov"
          >
            <div class="cov__top">
              <div>
                <p class="cov__outlet">{{ c.outlet }}</p>
                <p v-if="c.outletType" class="cov__type">{{ c.outletType }}</p>
              </div>
              <svg v-if="c.url" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#5B6474" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M7 17 17 7" />
                <path d="M8 7h9v9" />
              </svg>
            </div>
            <h3 class="cov__headline">“{{ c.headline }}”<span v-if="c.url" class="sr-only"> (opens in a new tab)</span></h3>
            <p v-if="c.date" class="cov__date">{{ day(c.date) }}</p>
          </component>
        </div>
      </div>
    </section>

    <section id="facts" class="section">
      <div class="container facts">
        <div class="facts__about">
          <p class="eyebrow">For editors</p>
          <h2 class="h2">About TWCShub</h2>
          <p class="facts__note">Use this approved description in articles and programmes.</p>
          <blockquote v-if="media.boilerplate" class="facts__quote">{{ media.boilerplate }}</blockquote>
          <button v-if="media.boilerplate" type="button" class="copy" :class="{ 'is-done': copied }" @click="copyDescription">
            <svg aria-hidden="true" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <rect x="9" y="9" width="12" height="12" rx="2" />
              <path d="M5 15V5a2 2 0 0 1 2-2h10" />
            </svg>
            <span aria-live="polite">{{ copied ? 'Copied to clipboard' : 'Copy description' }}</span>
          </button>
        </div>
        <div class="facts__keys">
          <h3 class="facts__h3">Key facts</h3>
          <div class="keys">
            <div v-for="f in facts" :key="f.label" class="key">
              <p class="key__value">{{ f.value }}</p>
              <p class="key__label">{{ f.label }}</p>
            </div>
          </div>
          <p class="facts__foot">
            Figures for {{ site?.figuresYear || '[year]' }}. Full detail in our
            <a :href="reportLink">Community Interest Report</a>.
          </p>
        </div>
      </div>
    </section>

    <section v-if="resources.length || photos.length || media.mediaKitUrl" id="assets" class="section section--grey">
      <div class="container assets">
        <div class="head head--split">
          <div class="head assets__intro">
            <p class="eyebrow">Media kit</p>
            <h2 class="h2">Brand and photo resources</h2>
            <p class="assets__text">
              Logos, guidelines and images cleared for press use. Please credit photos as listed and do not alter the logo.
            </p>
          </div>
          <a v-if="media.mediaKitUrl" :href="media.mediaKitUrl" class="btn btn--navy kit kit--wide">Download full media kit (ZIP)</a>
        </div>
        <div v-if="resources.length" class="dls">
          <a v-for="a in resources" :key="a.id" :href="a.url" class="card dl" target="_blank" rel="noopener">
            <span class="dl__text">
              <span class="dl__title">{{ a.title }}</span>
              <span v-if="a.details" class="dl__details">{{ a.details }}</span>
            </span>
            <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#0E7C7B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M12 3v12" />
              <path d="m7 10 5 5 5-5" />
              <path d="M5 21h14" />
            </svg>
          </a>
        </div>
        <a v-if="media.mediaKitUrl" :href="media.mediaKitUrl" class="btn btn--navy kit kit--narrow">Download full media kit (ZIP)</a>
        <div v-if="photos.length" class="photos-wrap">
          <h3 class="photos__h3">Photo library</h3>
          <div class="photos">
            <figure v-for="p in photos" :key="p.id" class="photo">
              <a :href="p.url" class="photo__link" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true">
                <img v-if="p.image" :src="p.image.url" :alt="p.image.alt || p.title" loading="lazy" />
              </a>
              <figcaption class="photo__cap">
                <span class="photo__title">{{ p.title }}</span>
                <a :href="p.url" class="photo__dl" target="_blank" rel="noopener">Download<span class="sr-only">: {{ p.title }}</span></a>
              </figcaption>
            </figure>
          </div>
        </div>
      </div>
    </section>

    <section class="press on-dark">
      <div class="container press__inner">
        <div class="press__text">
          <p class="press__eyebrow">Media enquiries</p>
          <h2 class="press__title">Speak to our press team</h2>
          <p class="press__body">
            We can arrange interviews with our director, volunteers and the residents we support, with their consent. We
            aim to reply within one working day.
          </p>
        </div>
        <dl class="press__dl">
          <dt>Contact</dt>
          <dd>{{ pressName }}</dd>
          <dt>Email</dt>
          <dd>
            <a v-if="pressEmail" :href="`mailto:${pressEmail}`">{{ pressEmail }}</a><template v-else>[press email]</template>
          </dd>
          <dt>Phone</dt>
          <dd>{{ pressPhone }}</dd>
          <template v-if="outOfHours">
            <dt>Out of hours</dt>
            <dd>{{ outOfHours }}</dd>
          </template>
        </dl>
      </div>
    </section>
  </div>
</template>

<style scoped>
.press-box {
  margin-top: 8px;
  padding: 18px 20px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.08);
  border: 1px solid rgba(255, 255, 255, 0.18);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.press-box__eyebrow,
.press__eyebrow {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--amber);
}
.press__eyebrow {
  letter-spacing: 0.14em;
}
.press-box__name {
  font-size: 16px;
  font-weight: 700;
}
.press-box__contact {
  font-size: 15px;
  font-weight: 500;
  color: var(--on-navy);
}
.press-box__contact a,
.press__dl a {
  color: #fff;
}

.stack {
  display: flex;
  flex-direction: column;
  gap: 32px;
}
.head {
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.head--split {
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 20px;
}
.years {
  gap: 8px;
  flex-wrap: wrap;
}

.releases {
  border-top: 1px solid var(--rule);
}
.release {
  padding: 26px 0;
  border-bottom: 1px solid var(--rule);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 16px 40px;
}
.release__date {
  flex: 0 0 140px;
  font-size: 14px;
  font-weight: 700;
  color: var(--muted);
}
.release__text {
  flex: 1 1 520px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.release__title {
  font-size: 20px;
  line-height: 1.35;
  font-weight: 800;
}
.release__title a {
  color: var(--navy);
  text-decoration: none;
}
.release__title a:hover {
  color: var(--teal);
  text-decoration: underline;
}
.release__summary {
  font-size: 15px;
  line-height: 1.6;
  font-weight: 500;
  color: var(--text);
}
.release__actions {
  display: flex;
  gap: 10px;
}
.release__btn {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 6px;
  border: 1.5px solid var(--field);
  color: var(--navy);
  font-size: 14px;
  font-weight: 700;
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 6px;
}
.release__btn--read {
  padding: 0 16px;
  border-color: var(--navy);
}
.release__btn:hover {
  border-color: var(--navy);
  background: var(--grey);
}

.coverage {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}
.cov {
  padding: 26px;
  color: var(--navy);
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.cov__top {
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: 12px;
}
.cov__outlet {
  font-size: 16px;
  font-weight: 800;
}
.cov__type,
.cov__date {
  margin-top: 2px;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}
.cov__headline {
  font-size: 18px;
  line-height: 1.4;
  font-weight: 700;
}
.cov__date {
  margin-top: auto;
}

.facts {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 64px;
}
.facts__about {
  flex: 1.2 1 520px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.facts__note {
  font-size: 15px;
  font-weight: 600;
  color: var(--muted);
}
.facts__quote {
  margin: 0;
  padding: 24px 26px;
  border-left: 4px solid var(--teal);
  border-radius: 0 8px 8px 0;
  background: var(--grey);
  font-size: 16px;
  line-height: 1.75;
  font-weight: 500;
  color: var(--navy);
}
.copy {
  align-self: flex-start;
  min-height: 46px;
  padding: 0 18px;
  border-radius: 6px;
  border: 1.5px solid var(--navy);
  background: #fff;
  color: var(--navy);
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.copy.is-done {
  border-color: var(--green);
  background: var(--ok-bg);
  color: var(--ok-ink);
}
.facts__keys {
  flex: 1 1 380px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.facts__h3 {
  font-size: 18px;
  font-weight: 800;
}
.keys {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 14px;
}
.key {
  padding: 22px;
  border: 1px solid var(--rule);
  border-radius: 8px;
  background: #fff;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.key__value {
  font-size: 32px;
  line-height: 1;
  font-weight: 800;
  color: var(--teal);
}
.key__label {
  font-size: 14px;
  line-height: 1.45;
  font-weight: 600;
  color: var(--text);
}
.facts__foot {
  font-size: 13px;
  font-weight: 500;
  color: var(--muted);
}
.facts__foot a {
  font-weight: 700;
}

.assets {
  display: flex;
  flex-direction: column;
  gap: 40px;
}
.assets__intro {
  max-width: 44rem;
}
.assets__text {
  font-size: 16px;
  line-height: 1.7;
  font-weight: 500;
  color: var(--text);
}
.kit--narrow {
  display: none;
}
.dls {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(270px, 1fr));
  gap: 16px;
}
.dl {
  padding: 20px 22px;
  color: var(--navy);
  text-decoration: none;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.dl__text {
  display: flex;
  flex-direction: column;
  gap: 3px;
}
.dl__title {
  font-size: 16px;
  font-weight: 700;
}
.dl__details {
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}
.photos-wrap {
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.photos__h3 {
  font-size: 20px;
  font-weight: 800;
}
.photos {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(340px, 1fr));
  gap: 24px;
}
.photo {
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.photo__link {
  display: block;
  border-radius: 8px;
  overflow: hidden;
}
.photo__link img {
  display: block;
  width: 100%;
  aspect-ratio: 4 / 3;
  object-fit: cover;
  transition: transform 0.3s ease;
}
.photo__link:hover img {
  transform: scale(1.03);
}
.photo__cap {
  display: flex;
  justify-content: space-between;
  gap: 12px;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}
.photo__dl {
  flex-shrink: 0;
  font-weight: 700;
}

.press {
  background: var(--navy);
  color: #fff;
}
.press__inner {
  padding-top: 72px;
  padding-bottom: 72px;
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 32px;
}
.press__text {
  flex: 1 1 520px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.press__title {
  color: #fff;
  font-size: 28px;
  line-height: 1.2;
  font-weight: 800;
}
.press__body {
  font-size: 16px;
  line-height: 1.65;
  font-weight: 500;
  color: var(--on-navy);
}
.press__dl {
  flex: 0 1 420px;
  margin: 0;
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 10px 16px;
  font-size: 15px;
}
.press__dl dt {
  font-weight: 600;
  color: var(--on-navy);
}
.press__dl dd {
  margin: 0;
  font-weight: 700;
  overflow-wrap: anywhere;
}

@media (prefers-reduced-motion: reduce) {
  .photo__link img {
    transition: none;
  }
  .photo__link:hover img {
    transform: none;
  }
}

@media (max-width: 760px) {
  .press-box {
    margin-top: 4px;
    padding: 16px;
  }
  .press-box__eyebrow,
  .press__eyebrow,
  .eyebrow {
    font-size: 12px;
  }
  .press-box__name {
    font-size: 15px;
  }
  .press-box__contact {
    font-size: 14px;
  }
  .section .h2 {
    font-size: 27px;
    line-height: 1.2;
  }
  .stack {
    gap: 18px;
  }
  .head {
    gap: 10px;
  }
  .head--split {
    flex-direction: column;
    align-items: stretch;
    gap: 18px;
  }
  .years {
    flex-wrap: nowrap;
    margin: 0 calc(-1 * var(--gutter));
    padding: 0 var(--gutter);
    scroll-padding-inline: var(--gutter);
  }
  .years .chip {
    min-height: 44px;
  }

  .release {
    padding: 18px 0;
    flex-direction: column;
    align-items: stretch;
    gap: 8px;
  }
  .release__date {
    flex: none;
    font-size: 13px;
  }
  .release__text {
    flex: none;
    gap: 8px;
  }
  .release__title {
    font-size: 17px;
  }
  .release__summary {
    font-size: 14px;
    line-height: 1.55;
  }
  .release__actions {
    margin-top: 4px;
  }
  .release__btn {
    flex: 1;
  }

  .coverage {
    display: flex;
    gap: 14px;
    margin: 0 calc(-1 * var(--gutter));
    padding: 2px var(--gutter) 6px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--gutter);
    scrollbar-width: none;
  }
  .coverage::-webkit-scrollbar {
    display: none;
  }
  .cov {
    flex: 0 0 80%;
    scroll-snap-align: start;
    padding: 20px;
    gap: 10px;
  }
  .cov__outlet {
    font-size: 15px;
  }
  .cov__type,
  .cov__date {
    font-size: 12px;
  }
  .cov__headline {
    font-size: 16px;
  }

  .facts {
    flex-direction: column;
    align-items: stretch;
    gap: 12px;
  }
  .facts__about,
  .facts__keys {
    flex: none;
    gap: 20px;
  }
  .facts__note {
    display: none;
  }
  .facts__quote {
    padding: 18px;
    font-size: 15px;
    line-height: 1.7;
  }
  .facts__keys {
    gap: 16px;
    margin-top: 12px;
  }
  .facts__h3 {
    font-size: 17px;
  }
  .keys {
    gap: 10px;
  }
  .key {
    padding: 16px;
  }
  .key__value {
    font-size: 24px;
  }
  .key__label {
    font-size: 13px;
    line-height: 1.4;
  }

  .assets {
    gap: 20px;
  }
  .assets__text {
    font-size: 15px;
    line-height: 1.65;
  }
  .kit--wide {
    display: none;
  }
  .kit--narrow {
    display: flex;
    min-height: 50px;
    font-size: 16px;
  }
  .dls {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .dl {
    min-height: 64px;
    padding: 14px 16px;
    gap: 14px;
  }
  .dl__title {
    font-size: 15px;
  }
  .photos-wrap {
    margin-top: 12px;
    gap: 20px;
  }
  .photos__h3 {
    font-size: 17px;
  }
  .photos {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 14px;
  }
  .photo {
    gap: 6px;
  }
  .photo__link {
    border-radius: 6px;
  }
  .photo__link img {
    aspect-ratio: 1 / 1;
  }
  .photo__title {
    display: none;
  }

  .press__inner {
    padding-top: 40px;
    padding-bottom: 40px;
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
  }
  .press__text {
    flex: none;
    gap: 14px;
  }
  .press__title {
    font-size: 24px;
  }
  .press__body {
    font-size: 15px;
  }
  .press__dl {
    flex: none;
    margin-top: 4px;
    grid-template-columns: 104px minmax(0, 1fr);
    gap: 8px 12px;
  }
}
</style>
