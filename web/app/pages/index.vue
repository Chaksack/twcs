<script setup lang="ts">
const { data: home } = await useFetch<HomeData>('/api/cms/home', { key: 'home' })
const { data: site } = await useSite()

useSeoMeta({
  title: '',
  description: () =>
    home.value?.heroBody ||
    'TWCShub brings local people, volunteers and partner organisations together to provide advice, skills and wellbeing support.',
})

const figures = computed(() => {
  const s = site.value
  return [
    { value: s?.peopleSupported || '[0,000]', label: `people supported in ${s?.figuresYear || '[year]'}`, colour: '#0E7C7B' },
    { value: s?.volunteers || '[000]', label: 'active volunteers', colour: '#F2A541' },
    { value: s?.partnerOrganisations || '[00]', label: 'partner organisations', colour: '#7B3F8C' },
    { value: s?.surplusReinvested || '100%', label: 'of surplus reinvested locally', colour: '#3F8F4E' },
  ]
})
const learnMore = (p: Programme) => (p.title === 'Volunteering' ? '#volunteer' : '#contact')
const tz = computed(() => site.value?.timezone || 'Europe/London')
const newsDate = (iso: string) => eventDate(iso, tz.value).short
const newsTagColour = (tag: string) => (tag === 'Event' ? '#0E7C7B' : (POST_COLOURS[tag as PostCategory] ?? '#1B2A41'))
const partnerLabel = (p: Partner) => (isPlaceholder(p.name) ? 'Partner logo' : p.name)
</script>

<template>
  <div v-if="home">
    <!-- Hero -->
    <section id="top" class="hero on-dark">
      <div class="hero__row">
        <div class="hero__text-wrap">
          <div class="hero__text">
            <p class="hero__eyebrow">
              <span class="wide">{{ home.heroEyebrow }}</span>
              <span class="narrow">{{ home.heroEyebrow.replace('Community Interest Company', 'CIC') }}</span>
            </p>
            <h1 class="hero__title">{{ home.heroTitle }}</h1>
            <p class="hero__body">{{ home.heroBody }}</p>
            <div class="hero__actions">
              <a href="#programmes" class="btn btn--amber btn--lg">Explore our programmes</a>
              <a href="#partners" class="btn btn--white-outline btn--lg">Partner with us</a>
            </div>
          </div>
        </div>
        <div v-if="home.heroImage" class="hero__image">
          <img :src="home.heroImage.url" :alt="home.heroImage.alt" :width="home.heroImage.width ?? undefined" :height="home.heroImage.height ?? undefined" fetchpriority="high" />
        </div>
      </div>
      <StripeBar :height="6" />
    </section>

    <!-- Impact figures -->
    <section id="impact" aria-label="Our impact" class="impact">
      <div class="container impact__grid">
        <div v-for="f in figures" :key="f.label" class="impact__item" :style="{ '--accent': f.colour }">
          <p class="impact__value">{{ f.value }}</p>
          <p class="impact__label">{{ f.label }}</p>
        </div>
      </div>
    </section>

    <!-- Programmes -->
    <section v-if="home.programmes.length" id="programmes" class="section section--grey">
      <div class="container">
        <div class="prog-head">
          <div class="prog-head__title">
            <p class="eyebrow">Our programmes</p>
            <h2 class="h2">Six areas of support, one front door.</h2>
          </div>
          <p class="prog-head__intro wide">
            Every programme is free at the point of use and open to all residents. Referrals are welcome from partner agencies, and
            self-referral is always available.
          </p>
          <p class="prog-head__intro narrow">Every programme is free at the point of use. Tap a programme to see what it offers and when it runs.</p>
        </div>
        <div class="prog-grid wide">
          <a v-for="(p, i) in home.programmes" :key="p.id" class="card prog-card" :href="learnMore(p)">
            <HomeProgrammeIcon :index="i" />
            <h3 class="h3">{{ p.title }}</h3>
            <p class="prog-card__desc">{{ p.description }}</p>
            <span class="prog-card__more">Learn more →</span>
          </a>
        </div>
        <HomeProgrammeAccordion class="narrow" :programmes="home.programmes" />
      </div>
    </section>

    <!-- Approach -->
    <section id="about" class="section">
      <div class="container approach">
        <img v-if="home.approachImage" class="approach__img" :src="home.approachImage.url" :alt="home.approachImage.alt" loading="lazy" />
        <div class="approach__text">
          <p class="eyebrow">Our approach</p>
          <h2 class="h2">Community-led, accountable and built to last.</h2>
          <ol class="approach__list">
            <li v-for="(a, i) in home.approach" :key="a.title" class="approach__item">
              <span class="approach__num">{{ String(i + 1).padStart(2, '0') }}</span>
              <div>
                <h3 class="approach__title">{{ a.title }}</h3>
                <p class="approach__body">{{ a.body }}</p>
              </div>
            </li>
          </ol>
          <NuxtLink to="/about#governance" class="approach__link">About TWCShub and our governance →</NuxtLink>
        </div>
      </div>
    </section>

    <!-- Quote and report -->
    <section v-if="home.quote.text || home.report" id="reports" class="reports on-dark">
      <div class="container reports__row">
        <figure v-if="home.quote.text" class="reports__quote">
          <svg aria-hidden="true" width="44" height="34" viewBox="0 0 44 34" fill="#F2A541"><path d="M0 34V20C0 9 6 2 17 0l2 5C12 7 9 11 9 17h8v17zm25 0V20c0-11 6-18 17-20l2 5c-7 2-10 6-10 12h8v17z" /></svg>
          <blockquote class="reports__text">{{ home.quote.text }}</blockquote>
          <figcaption v-if="home.quote.name || home.quote.role" class="reports__cite">
            {{ [home.quote.name, home.quote.role].filter(Boolean).join(', ') }}
          </figcaption>
        </figure>
        <div v-if="home.report" class="reports__card">
          <p class="reports__eyebrow">Impact report</p>
          <h2 class="reports__title">{{ home.report.title }}</h2>
          <p class="reports__desc">Our annual account of who we supported, what changed and how every surplus was reinvested.</p>
          <a :href="home.report.url" class="btn btn--white" download>Download report (PDF)</a>
        </div>
      </div>
    </section>

    <!-- Partners -->
    <section id="partners" class="partners">
      <div class="container partners__inner">
        <div class="partners__head">
          <h2 class="partners__title">{{ home.partners.length ? 'Working in partnership with' : 'Partner with us' }}</h2>
          <a href="#contact" class="arrow-link wide">Become a partner →</a>
        </div>
        <div v-if="home.partners.length" class="partners__grid">
          <component
            :is="p.url ? 'a' : 'div'"
            v-for="p in home.partners"
            :key="p.id"
            :href="p.url || undefined"
            class="partners__tile"
            :rel="p.url ? 'noopener' : undefined"
          >
            <img v-if="p.logo" :src="p.logo.url" :alt="p.name" loading="lazy" />
            <span v-else>{{ partnerLabel(p) }}</span>
          </component>
        </div>
        <a href="#contact" class="arrow-link narrow">Become a partner →</a>
      </div>
    </section>

    <!-- News -->
    <section v-if="home.news.length" id="news" class="section news">
      <div class="container">
        <div class="section-head">
          <div class="section-head__text">
            <p class="eyebrow">News and events</p>
            <h2 class="h2">Latest from the hub</h2>
          </div>
          <NuxtLink to="/blog" class="arrow-link wide">View all news →</NuxtLink>
        </div>
        <div class="news__grid">
          <NuxtLink v-for="n in home.news" :key="n.key" :to="n.href" class="card news-card">
            <img v-if="n.image" :src="n.image.url" :alt="n.image.alt" class="news-card__img" loading="lazy" />
            <div class="news-card__body">
              <p class="news-card__meta wide">{{ n.tag }} · {{ newsDate(n.date) }}</p>
              <span class="tag narrow" :style="{ background: newsTagColour(n.tag) }">{{ n.tag }}</span>
              <h3 class="news-card__title">{{ n.title }}</h3>
              <p class="news-card__date narrow">{{ newsDate(n.date) }}</p>
            </div>
          </NuxtLink>
        </div>
        <NuxtLink to="/blog" class="arrow-link narrow news__all">View all news →</NuxtLink>
      </div>
    </section>

    <!-- Volunteer -->
    <section id="volunteer" class="volunteer on-dark">
      <div class="container volunteer__row">
        <div class="volunteer__intro">
          <h2 class="volunteer__title">Give your time to your community.</h2>
          <p class="volunteer__lead">
            Join our volunteer team in a supported role with training, references and flexible hours, or bring your workplace to
            volunteer with us.
          </p>
          <ul v-if="home.volunteerBenefits.length" class="volunteer__list">
            <li v-for="b in home.volunteerBenefits" :key="b">
              <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.5l4.5 4.5L19 7.5" /></svg>
              <span>{{ b }}</span>
            </li>
          </ul>
          <p class="volunteer__partner">Volunteering as a team or business? <a href="#contact">Discuss a partnership</a></p>
        </div>
        <div class="volunteer__form">
          <VolunteerForm :programmes="home.programmes" />
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.narrow {
  display: none;
}

/* Hero */
.hero {
  background: var(--navy);
  color: #fff;
}
.hero__row {
  display: flex;
  flex-wrap: wrap;
}
.hero__text-wrap {
  flex: 1 1 560px;
  display: flex;
  justify-content: flex-end;
}
.hero__text {
  width: 100%;
  max-width: 620px;
  padding: 96px 56px 96px var(--gutter);
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.hero__eyebrow {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--amber);
}
.hero__title {
  color: #fff;
  font-size: clamp(2.4rem, 4.4vw, 3.6rem);
  line-height: 1.08;
  letter-spacing: -0.025em;
}
.hero__body {
  font-size: 18px;
  line-height: 1.65;
  color: var(--on-navy);
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 8px;
}
.hero__image {
  flex: 1 1 520px;
  min-height: 520px;
  position: relative;
}
.hero__image img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* Impact */
.impact {
  border-bottom: 1px solid var(--rule);
}
.impact__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 32px;
  padding-top: 48px;
  padding-bottom: 48px;
}
.impact__item {
  display: flex;
  flex-direction: column;
  gap: 6px;
  padding-left: 20px;
  border-left: 1px solid var(--field);
}
.impact__value {
  font-size: 40px;
  line-height: 1.1;
  font-weight: 800;
}
.impact__label {
  font-size: 15px;
  font-weight: 600;
  color: var(--text);
}

/* Programmes */
.prog-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 24px;
  margin-bottom: 48px;
}
.prog-head__title {
  flex: 1 1 520px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.prog-head__intro {
  flex: 1 1 380px;
  font-size: 17px;
  line-height: 1.65;
  color: var(--text);
}
.prog-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(320px, 1fr));
  gap: 20px;
}
.prog-card {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.prog-card__desc {
  font-size: 15px;
  line-height: 1.6;
  color: var(--text);
}
.prog-card__more {
  margin-top: auto;
  font-size: 15px;
  font-weight: 700;
  color: var(--teal);
}

/* Approach */
.approach {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 64px;
}
.approach__img {
  flex: 1 1 460px;
  min-width: 0;
  aspect-ratio: 5 / 4;
  height: auto;
  object-fit: cover;
  border-radius: 8px;
}
.approach__text {
  flex: 1 1 480px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.approach__list {
  list-style: none;
  padding: 0;
  border-bottom: 1px solid var(--rule);
}
.approach__item {
  display: grid;
  grid-template-columns: 56px minmax(0, 1fr);
  gap: 12px;
  padding: 18px 0;
  border-top: 1px solid var(--rule);
}
.approach__num {
  font-size: 15px;
  font-weight: 800;
  color: var(--teal);
}
.approach__title {
  font-size: 18px;
}
.approach__body {
  margin-top: 4px;
  font-size: 15px;
  line-height: 1.6;
  color: var(--text);
}
.approach__link {
  align-self: flex-start;
  font-size: 16px;
  font-weight: 700;
}

/* Quote and report */
.reports {
  background: var(--navy);
  color: #fff;
}
.reports__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 56px;
  padding-top: 88px;
  padding-bottom: 88px;
}
.reports__quote {
  flex: 1.4 1 520px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}
.reports__text {
  font-size: clamp(1.4rem, 2.2vw, 1.9rem);
  line-height: 1.4;
  font-weight: 700;
}
.reports__cite {
  font-size: 15px;
  font-weight: 600;
  color: var(--on-navy);
}
.reports__card {
  flex: 1 1 340px;
  padding: 32px;
  border-radius: 8px;
  background: rgba(255, 255, 255, 0.06);
  border: 1px solid rgba(255, 255, 255, 0.14);
  display: flex;
  flex-direction: column;
  align-items: flex-start;
  gap: 14px;
}
.reports__eyebrow {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--amber);
}
.reports__title {
  color: #fff;
  font-size: 26px;
  line-height: 1.2;
}
.reports__desc {
  font-size: 15px;
  line-height: 1.6;
  color: var(--on-navy);
}
.reports__card .btn {
  margin-top: 6px;
}

/* Partners */
.partners {
  border-bottom: 1px solid var(--rule);
}
.partners__inner {
  display: flex;
  flex-direction: column;
  gap: 32px;
  padding-top: 72px;
  padding-bottom: 72px;
}
.partners__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: baseline;
  gap: 16px;
}
.partners__title {
  font-size: 24px;
}
.partners__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(160px, 1fr));
  gap: 16px;
}
.partners__tile {
  height: 88px;
  padding: 12px;
  border-radius: 8px;
  background: var(--grey);
  display: flex;
  align-items: center;
  justify-content: center;
  text-align: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
  text-decoration: none;
}
.partners__tile img {
  max-height: 100%;
  width: auto;
  object-fit: contain;
}

/* News */
.news__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}
.news-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.news-card__img {
  width: 100%;
  aspect-ratio: 16 / 10;
  height: auto;
  object-fit: cover;
}
.news-card__body {
  padding: 24px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  flex: 1;
}
.news-card__meta {
  font-size: 13px;
  font-weight: 700;
  color: var(--teal);
}
.news-card__title {
  font-size: 19px;
  line-height: 1.35;
}
.news-card__date {
  margin-top: auto;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

/* Volunteer */
.volunteer {
  background: var(--teal);
  color: #fff;
}
.volunteer__row {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 48px 64px;
  padding-top: 80px;
  padding-bottom: 80px;
}
.volunteer__intro {
  flex: 1 1 380px;
  display: flex;
  flex-direction: column;
  gap: 16px;
}
.volunteer__title {
  color: #fff;
  font-size: clamp(1.7rem, 2.6vw, 2.2rem);
  line-height: 1.2;
}
.volunteer__lead {
  font-size: 17px;
  line-height: 1.6;
  color: #e3f2f1;
}
.volunteer__list {
  margin-top: 4px;
  padding: 0;
  list-style: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
  font-size: 16px;
  line-height: 1.5;
  font-weight: 600;
}
.volunteer__list li {
  display: flex;
  gap: 10px;
  align-items: flex-start;
}
.volunteer__list svg {
  flex: none;
  margin-top: 2px;
}
.volunteer__partner {
  margin-top: 4px;
  font-size: 15px;
  line-height: 1.6;
  color: #e3f2f1;
}
.volunteer__partner a {
  color: #fff;
  font-weight: 700;
}
.volunteer__form {
  flex: 1 1 520px;
  min-width: 0;
  color: var(--navy);
  display: flex;
  flex-direction: column;
}

/* Mobile (MHome) */
@media (max-width: 760px) {
  .wide {
    display: none;
  }
  .narrow {
    display: revert;
  }
  .hero__text {
    padding: 36px var(--gutter) 32px;
    gap: 18px;
  }
  .hero__eyebrow {
    font-size: 12px;
  }
  .hero__title {
    font-size: 36px;
    line-height: 1.1;
  }
  .hero__body {
    font-size: 16px;
  }
  .hero__actions {
    flex-direction: column;
    gap: 10px;
    margin-top: 4px;
  }
  .hero__actions .btn {
    min-height: 50px;
  }
  .hero__image {
    flex-basis: 100%;
    min-height: 0;
    aspect-ratio: 4 / 3;
  }
  .impact__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
    gap: 4px 20px;
    padding-top: 24px;
    padding-bottom: 32px;
  }
  .impact__item {
    padding: 16px 0;
    border-left: 0;
    border-top: 3px solid var(--accent);
    gap: 4px;
  }
  .impact__value {
    font-size: 28px;
    line-height: 1;
  }
  .impact__label {
    font-size: 13px;
    line-height: 1.4;
    color: var(--muted);
  }
  #programmes,
  .news {
    padding-top: 48px;
    padding-bottom: 48px;
  }
  .prog-head {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
    margin-bottom: 20px;
  }
  .prog-head__title {
    flex: none;
    gap: 20px;
  }
  .prog-head__intro {
    flex: none;
    font-size: 15px;
  }
  #about {
    padding-top: 48px;
    padding-bottom: 48px;
  }
  .approach {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
  }
  .approach__img {
    flex: none;
    aspect-ratio: 4 / 3;
  }
  .approach__text {
    flex: none;
    gap: 20px;
  }
  .approach__item {
    grid-template-columns: 34px minmax(0, 1fr);
    gap: 8px;
    padding: 14px 0;
  }
  .approach__num {
    font-size: 13px;
  }
  .approach__title {
    font-size: 16px;
  }
  .approach__body {
    margin-top: 2px;
    font-size: 14px;
    line-height: 1.55;
  }
  .reports__row {
    flex-direction: column;
    align-items: stretch;
    gap: 24px;
    padding-top: 44px;
    padding-bottom: 44px;
  }
  .reports__quote {
    flex: none;
    gap: 12px;
  }
  .reports__quote svg {
    width: 32px;
    height: 25px;
  }
  .reports__text {
    font-size: 20px;
    line-height: 1.45;
  }
  .reports__cite {
    font-size: 13px;
  }
  .reports__card {
    flex: none;
    padding: 22px;
    background: #22344f;
    border-color: #33476a;
    gap: 10px;
  }
  .reports__eyebrow {
    font-size: 12px;
  }
  .reports__title {
    font-size: 19px;
  }
  .reports__desc {
    font-size: 14px;
  }
  .reports__card .btn {
    align-self: stretch;
    min-height: 50px;
    font-size: 16px;
  }
  .partners__inner {
    gap: 20px;
    padding-top: 40px;
    padding-bottom: 40px;
  }
  .partners__title {
    font-size: 20px;
  }
  .partners__grid,
  .news__grid {
    display: flex;
    gap: 14px;
    margin: 0 calc(-1 * var(--gutter));
    padding: 2px var(--gutter) 6px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--gutter);
    scrollbar-width: none;
  }
  .partners__grid::-webkit-scrollbar,
  .news__grid::-webkit-scrollbar {
    display: none;
  }
  .partners__tile {
    flex: 0 0 130px;
    height: 64px;
    border-radius: 6px;
    background: #f1f4f7;
    font-size: 12px;
    scroll-snap-align: start;
  }
  .news {
    background: var(--grey);
  }
  .news .section-head {
    margin-bottom: 20px;
  }
  .news .section-head__text {
    gap: 20px;
  }
  .news-card {
    flex: 0 0 80%;
    scroll-snap-align: start;
  }
  .news-card__body {
    padding: 16px 18px 18px;
    gap: 8px;
  }
  .news-card__title {
    font-size: 17px;
  }
  .news-card .tag {
    display: inline-flex;
  }
  .news__all {
    display: inline-block;
    margin-top: 20px;
  }
  .volunteer__row {
    flex-direction: column;
    align-items: stretch;
    gap: 28px;
    padding-top: 44px;
    padding-bottom: 44px;
  }
  .volunteer__intro,
  .volunteer__form {
    flex: none;
  }
  .volunteer__title {
    font-size: 27px;
  }
  .volunteer__lead {
    font-size: 15px;
    line-height: 1.65;
    color: #d7f0ef;
  }
  .volunteer__list {
    font-size: 15px;
  }
}
</style>
