<script setup lang="ts">
const { data: about } = await useFetch<AboutData>('/api/cms/about', { key: 'about' })
const { data: site } = await useSite()

useSeoMeta({
  title: 'About us',
  description:
    'Together We Can Support (TWCS) is a Community Interest Company bringing local people, volunteers and partners together.',
})

const statements = computed(() =>
  [
    { label: 'Our purpose', text: about.value?.purpose, colour: 'var(--teal)' },
    { label: 'What we do', text: about.value?.whatWeDo, colour: '#b5651d' },
    { label: 'Our promise', text: about.value?.promise, colour: 'var(--purple)' },
  ].filter((s) => s.text),
)
</script>

<template>
  <div v-if="about">
    <section class="container split" style="padding-top: 72px; padding-bottom: 72px">
      <div class="stack" style="flex: 1 1 460px; gap: 20px">
        <p class="eyebrow">About us</p>
        <h1 class="display">A hub that belongs to its community.</h1>
        <p class="lead-lg">{{ about.intro }}</p>
        <StripeBar :height="6" width="160px" rounded />
      </div>
      <img
        v-if="about.heroImage"
        :src="about.heroImage.url"
        :alt="about.heroImage.alt"
        class="photo"
        style="flex: 1 1 440px; min-width: 0; border-radius: 24px"
      />
    </section>

    <section v-if="statements.length" class="bg-white">
      <div class="container section statements">
        <div v-for="s in statements" :key="s.label" class="stack" style="gap: 10px">
          <p class="eyebrow" :style="{ color: s.colour }">{{ s.label }}</p>
          <p style="font-size: 22px; line-height: 1.45; font-weight: 700">{{ s.text }}</p>
        </div>
      </div>
    </section>

    <section class="container section split" style="align-items: flex-start">
      <div class="stack" style="flex: 1 1 420px; gap: 16px">
        <p class="eyebrow">Why a CIC?</p>
        <h2 class="h2">Built for community benefit, not private profit.</h2>
        <p v-for="(p, i) in about.cicText" :key="i" class="lead">{{ p }}</p>
      </div>
      <div class="stats-2">
        <div class="stat" style="background: var(--navy); color: #fff">
          <p class="stat__value" style="font-size: 34px">100%</p>
          <p class="stat__label" style="color: var(--on-navy)">of any surplus reinvested in the community</p>
        </div>
        <div class="stat" style="background: var(--teal); color: #fff">
          <p class="stat__value" style="font-size: 34px">{{ site?.peopleSupported }}</p>
          <p class="stat__label">people supported this year</p>
        </div>
        <div class="stat" style="background: var(--amber)">
          <p class="stat__value" style="font-size: 34px">{{ site?.volunteers }}</p>
          <p class="stat__label">active volunteers</p>
        </div>
        <div class="stat" style="background: var(--purple); color: #fff">
          <p class="stat__value" style="font-size: 34px">{{ site?.volunteerHours }}</p>
          <p class="stat__label">volunteer hours given</p>
        </div>
      </div>
    </section>

    <section v-if="about.values.length" class="bg-white">
      <div class="container section stack" style="gap: 32px">
        <div class="stack measure" style="gap: 12px">
          <p class="eyebrow">Our values</p>
          <h2 class="h2">Five hands, five values.</h2>
          <p class="lead">Each hand in our logo carries one of the values that guide how we work. Together they make the whole.</p>
        </div>
        <div class="values">
          <div
            v-for="v in about.values"
            :key="v.name"
            class="card card--topline stack"
            :style="{ '--accent': colour(v.colour).bg, padding: '26px 22px', borderRadius: '18px', gap: '10px' }"
          >
            <h3 style="font-size: 22px; font-weight: 800">{{ v.name }}</h3>
            <p class="muted" style="font-size: 16px; line-height: 1.55">{{ v.description }}</p>
          </div>
        </div>
      </div>
    </section>

    <section v-if="about.timeline.length" class="container section split" style="align-items: flex-start">
      <div class="stack" style="flex: 1 1 340px; gap: 16px">
        <p class="eyebrow">Our story</p>
        <h2 class="h2">How we got here.</h2>
        <img
          v-if="about.storyImage"
          :src="about.storyImage.url"
          :alt="about.storyImage.alt"
          class="photo"
          style="margin-top: 8px"
          loading="lazy"
        />
      </div>
      <ol class="timeline">
        <li v-for="(t, i) in about.timeline" :key="i">
          <p style="font-size: 20px; font-weight: 800" :style="{ color: colour(t.colour).bg }">{{ t.year }}</p>
          <div class="stack" style="gap: 6px">
            <h3 style="font-size: 21px; font-weight: 800">{{ t.title }}</h3>
            <p class="muted" style="font-size: 16px; line-height: 1.6">{{ t.body }}</p>
          </div>
        </li>
      </ol>
    </section>

    <section class="bg-navy">
      <div class="container cta">
        <div class="stack" style="flex: 1 1 520px; gap: 12px">
          <h2 style="font-size: 34px; line-height: 1.15; font-weight: 800">Meet the people behind the hub.</h2>
          <p style="font-size: 18px; line-height: 1.6; color: var(--on-navy)">
            Our staff, directors and volunteers<template v-if="about.reports.length">, and our annual community interest reports</template>.
          </p>
        </div>
        <div class="chips" style="gap: 12px">
          <NuxtLink to="/team" class="btn btn--amber">Meet our team</NuxtLink>
          <a v-if="about.reports.length" href="#reports" class="btn btn--ghost">Annual reports</a>
        </div>
      </div>
    </section>

    <section v-if="about.reports.length" id="reports" class="container stack" style="gap: 20px; padding-top: 72px; padding-bottom: 72px">
      <h2 style="font-size: 28px; font-weight: 800">Annual community interest reports</h2>
      <div class="reports">
        <a v-for="r in about.reports" :key="r.id" :href="r.url" class="report" target="_blank" rel="noopener">
          <span style="font-size: 17px; font-weight: 700">{{ r.title }} (PDF)</span>
          <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0E7C7B" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M6 10l6 6 6-6M5 20h14" /></svg>
        </a>
      </div>
    </section>
  </div>
</template>

<style scoped>
.statements {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 40px;
}
.stats-2 {
  flex: 1 1 420px;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.values {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 16px;
}
.timeline {
  flex: 1.4 1 460px;
  list-style: none;
  margin: 0;
  padding: 0;
}
.timeline li {
  display: grid;
  grid-template-columns: 120px minmax(0, 1fr);
  gap: 24px;
  padding: 24px 0;
  border-top: 1px solid var(--line);
}
.cta {
  padding-top: 72px;
  padding-bottom: 72px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
}
.reports {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}
.report {
  padding: 22px 24px;
  border-radius: 16px;
  background: #fff;
  color: var(--navy);
  text-decoration: none;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
}
@media (max-width: 520px) {
  .timeline li {
    grid-template-columns: 1fr;
    gap: 8px;
  }
}
</style>
