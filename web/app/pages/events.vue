<script setup lang="ts">
const { data: events } = await useFetch<CmsEvent[]>('/api/cms/events', { key: 'events', default: () => [] })
const { data: site } = await useSite()
const tz = computed(() => site.value?.timezone ?? 'Europe/London')

useSeoMeta({
  title: 'Events',
  description: 'Workshops, family days and get-togethers at the TWCS community hub. Everyone is welcome.',
})

const featured = computed(() => events.value.find((e) => e.featured) ?? null)

const categories = ['All', 'Community', 'Family', 'Wellbeing', 'Skills'] as const
const cat = ref<(typeof categories)[number]>('All')
const shown = computed(() => events.value.filter((e) => cat.value === 'All' || e.category === cat.value))
const countText = computed(() => {
  const n = shown.value.length
  return `${n} ${n === 1 ? 'event' : 'events'}${cat.value === 'All' ? '' : ` in ${cat.value}`}`
})

const when = (e: CmsEvent) => {
  const s = eventDate(e.start, tz.value)
  return e.end ? `${s.time}–${eventDate(e.end, tz.value).time}` : s.time
}
</script>

<template>
  <div>
    <section class="container stack" style="gap: 20px; padding-top: 72px; padding-bottom: 40px">
      <p class="eyebrow">Events</p>
      <h1 class="display">Come along. Bring a friend.</h1>
      <p class="lead-lg" style="max-width: 42rem">
        Workshops, family days and get-togethers at the hub. Everything is free unless we say otherwise, and everyone
        is welcome.
      </p>
    </section>

    <section v-if="featured" class="container" style="padding-top: 16px; padding-bottom: 56px">
      <div class="featured">
        <img v-if="featured.image" :src="featured.image.url" :alt="featured.image.alt" class="featured__img" />
        <div class="featured__body">
          <p class="eyebrow" style="color: var(--amber)">Featured event</p>
          <h2 style="font-size: 36px; line-height: 1.1; font-weight: 800">{{ featured.title }}</h2>
          <p style="font-size: 17px; line-height: 1.6; color: var(--on-navy)">{{ featured.description }}</p>
          <p style="font-size: 16px; line-height: 1.7; font-weight: 700">
            {{ eventDate(featured.start, tz).long }} · {{ when(featured) }}<br />
            {{ featured.venue || 'At the hub' }}
          </p>
          <a :href="`/api/calendar/${featured.id}`" class="btn btn--amber self-start" download>Add to calendar</a>
        </div>
      </div>
    </section>

    <section class="container stack" style="gap: 24px; padding-bottom: 88px">
      <div class="list-head">
        <h2 style="font-size: 32px; font-weight: 800">Upcoming events</h2>
        <div role="group" aria-label="Filter events" class="chips">
          <button
            v-for="c in categories"
            :key="c"
            type="button"
            class="chip"
            :aria-pressed="cat === c"
            @click="cat = c"
          >
            {{ c }}
          </button>
        </div>
      </div>
      <p class="small" aria-live="polite">{{ countText }}</p>

      <div class="stack" style="gap: 14px">
        <article v-for="e in shown" :key="e.id" class="event lift">
          <div
            class="event__date"
            :style="{ background: colour(EVENT_COLOURS[e.category]).bg, color: colour(EVENT_COLOURS[e.category]).ink }"
          >
            <p style="font-size: 13px; font-weight: 700; letter-spacing: 0.1em">{{ eventDate(e.start, tz).mon }}</p>
            <p style="font-size: 30px; line-height: 1; font-weight: 800">{{ eventDate(e.start, tz).day }}</p>
          </div>
          <div class="stack" style="flex: 1 1 360px; gap: 6px">
            <p class="event__meta">{{ e.category }} · {{ when(e) }}</p>
            <h3 style="font-size: 22px; font-weight: 800">{{ e.title }}</h3>
            <p class="muted" style="font-size: 16px; line-height: 1.55">{{ e.description }}</p>
          </div>
          <a :href="`/api/calendar/${e.id}`" class="btn btn--navy event__btn" download>
            Add to calendar<span class="sr-only">: {{ e.title }}</span>
          </a>
        </article>
        <p v-if="!shown.length" class="lead">
          Nothing coming up here just yet. Check back soon, or see our regular weekly sessions.
        </p>
      </div>

      <p class="small" style="font-weight: 500">
        Looking for regular weekly sessions? See <NuxtLink to="/#whatson" style="font-weight: 700">What’s on</NuxtLink>.
      </p>
    </section>

    <section class="bg-amber">
      <div class="container cta">
        <div class="stack" style="flex: 1 1 520px; gap: 10px">
          <h2 style="font-size: 32px; line-height: 1.15; font-weight: 800">Want to run an event at the hub?</h2>
          <p style="font-size: 18px; line-height: 1.6">
            Community groups and partners can use our space. Tell us your idea and we’ll help make it happen.
          </p>
        </div>
        <NuxtLink to="/contact?topic=Partnership" class="btn btn--navy">Get in touch</NuxtLink>
      </div>
    </section>
  </div>
</template>

<style scoped>
.featured {
  border-radius: 24px;
  overflow: hidden;
  background: var(--navy);
  color: #fff;
  display: flex;
  flex-wrap: wrap;
}
.featured__img {
  flex: 1 1 520px;
  min-width: 0;
  min-height: 340px;
  object-fit: cover;
}
.featured__body {
  flex: 1 1 380px;
  padding: 40px;
  display: flex;
  flex-direction: column;
  gap: 16px;
  justify-content: center;
}
.list-head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.event {
  padding: 22px;
  border-radius: 20px;
  background: #fff;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 24px;
}
.event__date {
  flex: 0 0 96px;
  height: 96px;
  border-radius: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 2px;
}
.event__meta {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.1em;
  text-transform: uppercase;
  color: var(--muted-2);
}
.event__btn {
  min-height: 48px;
  padding: 0 22px;
  font-size: 16px;
}
.cta {
  padding-top: 64px;
  padding-bottom: 64px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 24px;
}
</style>
