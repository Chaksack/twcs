<script setup lang="ts">
const { data: events } = await useFetch<EventsData>('/api/cms/events', { key: 'events' })
const { data: site } = await useSite()

const intro =
  'Workshops, briefings and community gatherings at the hub. Most events are free and open to all; partner briefings are for organisations working with us.'
useSeoMeta({ title: 'Events', description: intro })

const tz = computed(() => site.value?.timezone || 'Europe/London')
const categories = ['All', 'Community', 'Skills', 'Family', 'Wellbeing', 'Partner briefing'] as const
const category = ref<string>('All')

const upcoming = computed(() => events.value?.upcoming ?? [])
const featured = computed(() => upcoming.value.find((e) => e.featured) ?? upcoming.value[0] ?? null)
const shown = computed(() => upcoming.value.filter((e) => category.value === 'All' || e.category === category.value))

const venue = (e: CmsEvent) => e.venue || `TWCShub, ${site.value?.streetAddress || '[street address]'}`
const badge = (e: CmsEvent) => eventBadge(e.start, tz.value)
const tagColour = (c: EventCategory) => brandHex(EVENT_COLOURS[c] ?? 'teal')
</script>

<template>
  <div v-if="events">
    <PageHero title="Events" :intro="intro">
      <div class="hero-actions">
        <a href="/api/calendar.ics" class="btn btn--amber">Subscribe to the calendar</a>
        <a href="#hire" class="btn btn--white-outline">Hire our space</a>
      </div>
    </PageHero>

    <section v-if="featured" class="featured-wrap">
      <div class="container">
        <article :id="`event-${featured.id}`" class="featured">
          <img v-if="featured.image" :src="featured.image.url" :alt="featured.image.alt" class="featured__img" />
          <div class="featured__body">
            <p class="eyebrow">Featured event</p>
            <h2 class="featured__title">{{ featured.title }}</h2>
            <p class="featured__desc">{{ featured.description }}</p>
            <dl class="featured__facts">
              <dt>Date</dt>
              <dd>{{ eventDate(featured.start, tz).long }}</dd>
              <dt>Time</dt>
              <dd>{{ timeRange(featured.start, featured.end, tz).replace('–', ' – ') }}</dd>
              <dt>Venue</dt>
              <dd>{{ venue(featured) }}</dd>
              <dt>Cost</dt>
              <dd>{{ featured.cost || 'Free' }}</dd>
            </dl>
            <EventsEventAction :event="featured" primary class="featured__action" />
          </div>
        </article>
      </div>
    </section>

    <section id="list" class="list">
      <div class="container list__inner">
        <div class="list__head">
          <h2 class="list__title">Upcoming events</h2>
          <div role="group" aria-label="Filter by type" class="chips list__filters">
            <button
              v-for="c in categories"
              :key="c"
              type="button"
              class="chip"
              :aria-pressed="category === c"
              @click="category = c"
            >
              {{ c }}
            </button>
          </div>
        </div>
        <p class="list__count" aria-live="polite">{{ eventCountText(shown.length, category) }}</p>
        <div class="list__rows">
          <article v-for="e in shown" :id="e === featured ? undefined : `event-${e.id}`" :key="e.id" class="ev">
            <div class="ev__date">
              <p class="ev__mon">{{ badge(e).mon }}</p>
              <p class="ev__day">{{ badge(e).day }}</p>
            </div>
            <div class="ev__body">
              <p class="ev__meta">
                <span class="tag" :style="{ background: tagColour(e.category) }">{{ e.category }}</span>
                <span class="ev__wide">{{ timeRange(e.start, e.end, tz) }}</span>
                <span class="ev__wide">{{ e.venue || 'At the hub' }}</span>
              </p>
              <h3 class="ev__title">{{ e.title }}</h3>
              <p class="ev__desc">{{ e.description }}</p>
              <p class="ev__narrow-meta">{{ timeRange(e.start, e.end, tz) }} · {{ e.venue || 'At the hub' }}</p>
            </div>
            <EventsEventAction :event="e" />
          </article>
          <p v-if="!shown.length" class="list__empty">No upcoming events in this category.</p>
        </div>
      </div>
    </section>

    <section v-if="events.past.length" class="section section--grey past">
      <div class="container">
        <div class="section-head">
          <div class="section-head__text">
            <p class="eyebrow">Recently</p>
            <h2 class="h2">Past events</h2>
          </div>
        </div>
        <div class="past__grid">
          <article v-for="e in events.past" :key="e.id" class="card past-card">
            <img v-if="e.image" :src="e.image.url" :alt="e.image.alt" class="past-card__img" loading="lazy" />
            <div class="past-card__body">
              <p class="past-card__meta ev__wide-block">{{ eventDate(e.start, tz).short }} · {{ e.category }}</p>
              <span class="tag past-card__tag" :style="{ background: tagColour(e.category) }">{{ e.category }}</span>
              <h3 class="past-card__title">{{ e.title }}</h3>
              <p class="past-card__date">{{ eventDate(e.start, tz).short }}</p>
            </div>
          </article>
        </div>
      </div>
    </section>

    <section id="hire" class="hire on-dark">
      <div class="container hire__row">
        <div class="hire__text">
          <p class="hire__eyebrow">Venue hire</p>
          <h2 class="hire__title">Host your event at TWCShub</h2>
          <p class="hire__body">
            Our meeting and activity spaces are available to community groups, charities and businesses. Every booking helps fund our
            programmes. {{ site?.hireRates || 'Rates from [amount] per [hour].' }}
          </p>
        </div>
        <div class="hire__actions">
          <a href="#contact" class="btn btn--amber">Enquire about hire</a>
          <a v-if="site?.rateCardUrl" :href="site.rateCardUrl" class="btn btn--white-outline" target="_blank" rel="noopener">Download rate card</a>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.hero-actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
}

.featured-wrap .container {
  padding-top: 72px;
  padding-bottom: 24px;
}
.featured {
  border-radius: 8px;
  border: 1px solid var(--rule);
  overflow: hidden;
  display: flex;
  flex-wrap: wrap;
  scroll-margin-top: 24px;
}
.featured__img {
  flex: 1.2 1 520px;
  min-width: 0;
  min-height: 360px;
  object-fit: cover;
}
.featured__body {
  flex: 1 1 420px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.featured__title {
  font-size: 30px;
  line-height: 1.2;
}
.featured__desc {
  font-size: 16px;
  line-height: 1.65;
  color: var(--text);
}
.featured__facts {
  margin: 0;
  display: grid;
  grid-template-columns: 90px minmax(0, 1fr);
  gap: 10px 16px;
  font-size: 15px;
}
.featured__facts dt {
  font-weight: 700;
  color: var(--muted);
}
.featured__facts dd {
  margin: 0;
  font-weight: 600;
}
.featured__action {
  align-self: flex-start;
}

.list__inner {
  display: flex;
  flex-direction: column;
  gap: 24px;
  padding-top: 48px;
  padding-bottom: 96px;
}
.list__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.list__title {
  font-size: 28px;
}
.list__count {
  font-size: 14px;
  font-weight: 600;
  color: var(--muted);
}
.list__rows {
  border-top: 1px solid var(--rule);
}
.list__empty {
  padding: 32px 0;
  color: var(--muted);
  font-weight: 600;
}
.ev {
  padding: 24px 0;
  border-bottom: 1px solid var(--rule);
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 20px 32px;
  scroll-margin-top: 24px;
}
.ev__date {
  flex: 0 0 84px;
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.ev__mon {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.1em;
  color: var(--teal);
}
.ev__day {
  font-size: 34px;
  line-height: 1;
  font-weight: 800;
}
.ev__body {
  flex: 1 1 420px;
  min-width: 0;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.ev__meta {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 8px 14px;
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}
.ev__meta .tag {
  padding: 2px 8px;
  font-size: 13px;
  letter-spacing: 0;
}
.ev__title {
  font-size: 20px;
}
.ev__desc {
  font-size: 15px;
  line-height: 1.6;
  color: var(--text);
}
.ev__narrow-meta,
.past-card__tag,
.past-card__date {
  display: none;
}

.past__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 24px;
}
.past-card {
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.past-card__img {
  width: 100%;
  aspect-ratio: 16 / 10;
  height: auto;
  object-fit: cover;
}
.past-card__body {
  padding: 22px;
  display: flex;
  flex-direction: column;
  gap: 8px;
  flex: 1;
}
.past-card__meta {
  font-size: 13px;
  font-weight: 700;
  color: var(--teal);
}
.past-card__title {
  font-size: 18px;
  line-height: 1.35;
}

.hire {
  background: var(--navy);
  color: #fff;
}
.hire__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
  padding-top: 72px;
  padding-bottom: 72px;
}
.hire__text {
  flex: 1 1 560px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.hire__eyebrow {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.14em;
  text-transform: uppercase;
  color: var(--amber);
}
.hire__title {
  color: #fff;
  font-size: 28px;
  line-height: 1.2;
}
.hire__body {
  font-size: 16px;
  line-height: 1.65;
  color: var(--on-navy);
}
.hire__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

@media (max-width: 760px) {
  .featured-wrap .container {
    padding-top: 28px;
    padding-bottom: 8px;
  }
  .featured {
    flex-direction: column;
  }
  .featured__img {
    flex: none;
    min-height: 0;
    aspect-ratio: 16 / 10;
  }
  .featured__body {
    flex: none;
    padding: 20px;
    gap: 12px;
  }
  .featured__title {
    font-size: 23px;
  }
  .featured__desc {
    font-size: 15px;
  }
  .featured__facts {
    grid-template-columns: 64px minmax(0, 1fr);
    gap: 6px 12px;
    font-size: 14px;
  }
  .featured__facts dt {
    font-weight: 600;
  }
  .featured__facts dd {
    font-weight: 700;
  }
  .featured__action {
    align-self: stretch;
  }
  .list__inner {
    gap: 20px;
    padding-top: 32px;
    padding-bottom: 48px;
  }
  .list__title {
    font-size: 27px;
    letter-spacing: -0.02em;
  }
  .list__filters {
    flex-wrap: nowrap;
    overflow-x: auto;
    margin: 0 calc(-1 * var(--gutter));
    padding: 0 var(--gutter);
    scrollbar-width: none;
  }
  .list__filters::-webkit-scrollbar {
    display: none;
  }
  .list__filters .chip {
    flex: 0 0 auto;
    min-height: 44px;
  }
  .list__count {
    font-size: 13px;
  }
  .ev {
    display: grid;
    grid-template-columns: 54px minmax(0, 1fr);
    align-items: start;
    gap: 12px 16px;
    padding: 18px 0;
  }
  .ev__date {
    padding: 8px 0;
    border-radius: 6px;
    background: #f1f4f7;
    text-align: center;
  }
  .ev__mon {
    font-size: 11px;
  }
  .ev__day {
    font-size: 24px;
    line-height: 1.1;
  }
  .ev__body {
    flex: none;
  }
  .ev__wide,
  .ev__desc {
    display: none;
  }
  .ev__title {
    font-size: 17px;
    line-height: 1.3;
  }
  .ev__narrow-meta {
    display: block;
    font-size: 13px;
    font-weight: 600;
    color: var(--muted);
  }
  .ev > :last-child {
    grid-column: 1 / -1;
  }
  .past {
    padding-top: 48px;
    padding-bottom: 48px;
  }
  .past .section-head {
    margin-bottom: 20px;
  }
  .past__grid {
    display: flex;
    gap: 14px;
    margin: 0 calc(-1 * var(--gutter));
    padding: 2px var(--gutter) 6px;
    overflow-x: auto;
    scroll-snap-type: x mandatory;
    scroll-padding-inline: var(--gutter);
    scrollbar-width: none;
  }
  .past__grid::-webkit-scrollbar {
    display: none;
  }
  .past-card {
    flex: 0 0 80%;
    scroll-snap-align: start;
  }
  .past-card__body {
    padding: 16px 18px 18px;
  }
  .past-card__meta {
    display: none;
  }
  .past-card__tag {
    display: inline-flex;
  }
  .past-card__title {
    font-size: 17px;
  }
  .past-card__date {
    display: block;
    margin-top: auto;
    font-size: 13px;
    font-weight: 600;
    color: var(--muted);
  }
  .hire__row {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
    padding-top: 40px;
    padding-bottom: 40px;
  }
  .hire__text {
    flex: none;
  }
  .hire__eyebrow {
    font-size: 12px;
  }
  .hire__title {
    font-size: 24px;
  }
  .hire__body {
    font-size: 15px;
  }
  .hire__actions {
    flex-direction: column;
    gap: 10px;
  }
  .hire__actions .btn {
    min-height: 50px;
    font-size: 16px;
  }
}
</style>
