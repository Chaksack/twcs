<script setup lang="ts">
const { data: home } = await useFetch<HomeData>('/api/cms/home', { key: 'home' })
const { data: site } = await useSite()

useSeoMeta({
  title: '',
  description:
    'Together We Can Support is a community hub offering free advice, friendship, skills and a warm welcome to everyone in our community.',
})

const stepColours: BrandColour[] = ['teal', 'amber', 'green', 'purple']
const ways = [
  {
    to: '/get-involved#volunteer',
    title: 'Volunteer',
    body: 'Give a few hours a month and be the friendly face someone needs.',
    cta: 'Become a volunteer →',
    colour: 'teal' as BrandColour,
  },
  {
    to: '/get-involved#partner',
    title: 'Partner with us',
    body: 'Businesses, charities and public services: let’s reach more people together.',
    cta: 'Start a conversation →',
    colour: 'amber' as BrandColour,
  },
  {
    to: '/get-involved#donate',
    title: 'Donate',
    body: 'Every gift keeps the doors open and the kettle on for someone who needs it.',
    cta: 'Make a donation →',
    colour: 'purple' as BrandColour,
  },
]
</script>

<template>
  <div v-if="home">
    <HomeHeroCarousel v-if="home.slides.length" :slides="home.slides" :autoplay-seconds="home.autoplaySeconds" />

    <HomeSupportFinder v-if="home.needs.length" :needs="home.needs" />

    <section v-if="home.steps.length" class="container section stack" style="gap: 40px">
      <h2 class="h2">How it works</h2>
      <ol class="steps">
        <li v-for="(s, i) in home.steps" :key="i" class="stack" style="gap: 12px">
          <p
            class="steps__num"
            aria-hidden="true"
            :style="{ background: colour(stepColours[i]).bg, color: colour(stepColours[i]).ink }"
          >
            {{ i + 1 }}
          </p>
          <h3 class="h3">{{ s.title }}</h3>
          <p class="muted" style="font-size: 17px; line-height: 1.6">{{ s.body }}</p>
        </li>
      </ol>
    </section>

    <HomeWhatsOn :sessions="home.sessions" />

    <section id="about" class="bg-navy">
      <div class="container section split">
        <div class="stack" style="flex: 1 1 420px; gap: 18px">
          <p class="eyebrow" style="color: var(--amber)">About us</p>
          <h2 class="h2">Five hands. Five values. One community.</h2>
          <p class="lead" style="color: var(--on-navy)">
            Together We Can Support is a Community Interest Company. That means we exist for the benefit of our
            community, and anything we earn goes back into the hub. Each hand in our logo stands for one of the values
            that guide us.
          </p>
          <NuxtLink to="/about" class="self-start" style="color: var(--amber); font-size: 17px; font-weight: 700">
            Read our story
          </NuxtLink>
        </div>
        <ul class="values">
          <li v-for="v in home.values" :key="v.name">
            <span class="dot" :style="{ background: colour(v.colour).onDark }" />
            <p>
              <strong>{{ v.name }}</strong> — {{ v.short }}
            </p>
          </li>
        </ul>
        <div class="stats">
          <div class="stat" style="background: rgba(255, 255, 255, 0.08)">
            <p class="stat__value">{{ site?.peopleSupported }}</p>
            <p class="stat__label" style="color: var(--on-navy)">people supported this year</p>
          </div>
          <div class="stat" style="background: rgba(255, 255, 255, 0.08)">
            <p class="stat__value">{{ site?.volunteers }}</p>
            <p class="stat__label" style="color: var(--on-navy)">volunteers putting their hands in</p>
          </div>
          <div class="stat" style="background: rgba(255, 255, 255, 0.08)">
            <p class="stat__value">100%</p>
            <p class="stat__label" style="color: var(--on-navy)">of any surplus reinvested in the community</p>
          </div>
        </div>
      </div>
    </section>

    <section class="container section stack" style="gap: 40px">
      <div class="row-between">
        <h2 class="h2">Put your hand in.</h2>
        <NuxtLink to="/get-involved" style="font-size: 17px; font-weight: 700">All the ways to help</NuxtLink>
      </div>
      <div class="ways">
        <NuxtLink
          v-for="w in ways"
          :key="w.to"
          :to="w.to"
          class="way lift"
          :style="{ background: colour(w.colour).bg, color: colour(w.colour).ink }"
        >
          <h3 style="font-size: 26px; font-weight: 800">{{ w.title }}</h3>
          <p style="font-size: 17px; line-height: 1.55">{{ w.body }}</p>
          <span style="margin-top: 8px; font-size: 16px; font-weight: 700">{{ w.cta }}</span>
        </NuxtLink>
      </div>
    </section>

    <section class="bg-white">
      <div class="container section split">
        <img
          v-if="home.visitImage"
          :src="home.visitImage.url"
          :alt="home.visitImage.alt"
          class="photo"
          style="flex: 1 1 420px; min-width: 0"
          loading="lazy"
        />
        <div class="stack" style="flex: 1 1 380px; gap: 20px">
          <p class="eyebrow">Visit the hub</p>
          <h2 class="h2">The door is open.</h2>
          <OpenBadge size="md" />
          <p style="font-size: 18px; line-height: 1.6; font-weight: 600">
            {{ site?.streetAddress }}<br />{{ site?.townPostcode }}
          </p>
          <p v-if="site" class="muted" style="font-size: 17px; line-height: 1.7">
            Monday–Friday: {{ fmtTime(site.weekdayOpen) }}–{{ fmtTime(site.weekdayClose) }} · Saturday:
            {{ fmtTime(site.saturdayOpen) }}–{{ fmtTime(site.saturdayClose) }}<br />
            Phone: {{ site.phone }}<br />
            <template v-if="site.email">Email: <a :href="`mailto:${site.email}`">{{ site.email }}</a></template>
          </p>
          <NuxtLink to="/contact" class="btn btn--navy self-start">Directions and contact</NuxtLink>
        </div>
      </div>
    </section>

    <HomeNewsletterForm />
  </div>
</template>

<style scoped>
.steps {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 32px;
}
.steps__num {
  width: 52px;
  height: 52px;
  border-radius: 50%;
  font-size: 22px;
  font-weight: 800;
  display: flex;
  align-items: center;
  justify-content: center;
}
.values {
  flex: 1 1 420px;
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-direction: column;
  gap: 14px;
}
.values li {
  display: flex;
  gap: 16px;
  align-items: baseline;
}
.values p {
  font-size: 17px;
  line-height: 1.5;
  color: var(--on-navy);
}
.values strong {
  color: #fff;
  font-weight: 800;
}
.stats {
  flex: 1 1 100%;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
  margin-top: 8px;
}
.row-between {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.ways {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 24px;
}
.way {
  padding: 32px;
  border-radius: 20px;
  text-decoration: none;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.way:hover {
  color: inherit;
}
</style>
