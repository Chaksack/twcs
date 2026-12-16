<script setup lang="ts">
const { data } = await useFetch<GetInvolvedData>('/api/cms/get-involved', { key: 'get-involved' })

useSeoMeta({
  title: 'Get involved',
  description: 'Volunteer, partner with us or donate. However you put your hand in, you help someone in our community.',
})
</script>

<template>
  <div v-if="data">
    <section class="bg-teal">
      <div class="container split" style="padding-top: 72px; padding-bottom: 72px; gap: 40px">
        <div class="stack" style="flex: 1 1 520px; gap: 20px">
          <p class="eyebrow" style="color: #ffe3b8">Get involved</p>
          <h1 class="display">Every hand makes the circle stronger.</h1>
          <p style="max-width: 36rem; font-size: 20px; line-height: 1.55; color: #e3f2f1">
            Give your time, your skills or a gift. However you put your hand in, you help someone in our community take
            their next step.
          </p>
          <div class="chips" style="gap: 12px">
            <a href="#volunteer" class="btn btn--white">Volunteer</a>
            <a href="#partner" class="btn btn--ghost">Partner with us</a>
            <a href="#donate" class="btn btn--ghost">Donate</a>
          </div>
        </div>
        <img
          src="/images/logo-mark-light.png"
          alt=""
          width="300"
          height="336"
          style="flex: 0 1 300px; width: 300px; height: auto; margin: 0 auto"
        />
      </div>
    </section>

    <section id="volunteer" class="container section stack" style="gap: 36px">
      <div class="stack measure" style="gap: 12px">
        <p class="eyebrow">Volunteer</p>
        <h2 class="h2">Be the friendly face someone needs.</h2>
        <p class="lead">
          No special qualifications needed — just kindness and a little time. We’ll give you training, support and a cup
          of tea.
        </p>
      </div>
      <div class="roles">
        <div
          v-for="r in data.roles"
          :key="r.id"
          class="card card--topline stack"
          :style="{ '--accent': colour(r.colour).bg, padding: '24px', borderRadius: '16px', gap: '8px' }"
        >
          <h3 style="font-size: 20px; font-weight: 800">{{ r.title }}</h3>
          <p class="muted" style="font-size: 16px; line-height: 1.55">{{ r.description }}</p>
          <p v-if="r.commitment" style="margin-top: 4px; font-size: 14px; font-weight: 700; color: var(--teal)">
            {{ r.commitment }}
          </p>
        </div>
      </div>
      <VolunteerForm />
    </section>

    <section id="partner" class="bg-white">
      <div class="container section split">
        <div class="stack" style="flex: 1 1 440px; gap: 16px">
          <p class="eyebrow" style="color: #b5651d">Partner with us</p>
          <h2 class="h2">Reach more people, together.</h2>
          <p class="lead">
            We work with local businesses, charities, faith groups, schools and public services. Refer people to us,
            sponsor a programme, run a session at the hub, or give your team a volunteering day.
          </p>
          <NuxtLink to="/contact?topic=Partnership" class="btn btn--navy self-start" style="margin-top: 8px">
            Start a conversation
          </NuxtLink>
        </div>
        <ul v-if="data.partners.length" class="partners" aria-label="Some of our partners">
          <li v-for="p in data.partners" :key="p.id">
            <component :is="p.url ? 'a' : 'div'" :href="p.url || undefined" class="partner">
              <img v-if="p.logo" :src="p.logo.url" :alt="p.name" loading="lazy" />
              <span v-else>{{ p.name }}</span>
            </component>
          </li>
        </ul>
      </div>
    </section>

    <section id="donate" class="container section split" style="align-items: flex-start">
      <div class="stack" style="flex: 1 1 420px; gap: 16px">
        <p class="eyebrow" style="color: var(--purple)">Donate</p>
        <h2 class="h2">Keep the doors open and the kettle on.</h2>
        <p class="lead">
          As a Community Interest Company, every gift stays in our community and goes straight into support for local
          people.
        </p>
      </div>
      <DonatePanel :donations="data.donations" />
    </section>
  </div>
</template>

<style scoped>
.roles {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: 20px;
}
.partners {
  flex: 1 1 420px;
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}
.partner {
  aspect-ratio: 3 / 2;
  border-radius: 16px;
  background: var(--cream);
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  font-weight: 700;
  color: var(--navy);
  text-decoration: none;
}
.partner img {
  max-height: 100%;
  object-fit: contain;
}
</style>
