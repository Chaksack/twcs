<script setup lang="ts">
const { data: about } = await useFetch<AboutData>('/api/cms/about', { key: 'about' })
const { data: site } = await useSite()

useSeoMeta({
  title: 'About',
  description: () => about.value?.intro || 'About TWCShub, a Community Interest Company.',
})

const statements = computed(() =>
  [
    { label: 'Our mission', text: about.value?.purpose },
    { label: 'Our vision', text: about.value?.whatWeDo },
    { label: 'Our promise', text: about.value?.promise },
  ].filter((s) => s.text),
)
</script>

<template>
  <div v-if="about">
    <PageHero title="About TWCShub" current="About" :intro="about.intro" :image="about.heroImage" />

    <section v-if="statements.length" class="statements">
      <div class="container statements__grid">
        <div v-for="s in statements" :key="s.label" class="statement">
          <p class="eyebrow">{{ s.label }}</p>
          <p class="statement__text">{{ s.text }}</p>
        </div>
      </div>
    </section>

    <section class="section section--grey">
      <div class="container who">
        <div class="who__text">
          <p class="eyebrow">Who we are</p>
          <h2 class="h2">A community hub with a business mindset and a social purpose.</h2>
          <p v-for="(p, i) in about.cicText" :key="i" class="who__para">{{ p }}</p>
        </div>
        <div v-if="about.atAGlance.length" class="card glance">
          <h3 class="glance__title">At a glance</h3>
          <dl>
            <div v-for="r in about.atAGlance" :key="r.label" class="glance__row">
              <dt>{{ r.label }}</dt>
              <dd>{{ r.value }}</dd>
            </div>
          </dl>
        </div>
      </div>
    </section>

    <section v-if="about.values.length" class="section">
      <div class="container">
        <div class="section-head">
          <div class="section-head__text">
            <p class="eyebrow">Our values</p>
            <h2 class="h2">Five values guide every decision.</h2>
            <p class="body">Each value is represented by one of the five hands in our logo.</p>
          </div>
        </div>
        <ul class="values">
          <li v-for="v in about.values" :key="v.name" class="value" :style="{ '--accent': brandHex(v.colour) }">
            <h3 class="value__name">{{ v.name }}</h3>
            <p class="value__short">{{ v.short }}</p>
          </li>
        </ul>
      </div>
    </section>

    <section v-if="about.timeline.length" class="section section--grey">
      <div class="container">
        <div class="section-head">
          <div class="section-head__text">
            <p class="eyebrow">Our journey</p>
            <h2 class="h2">Milestones</h2>
          </div>
        </div>
        <ol class="milestones">
          <li v-for="(t, i) in about.timeline" :key="i" class="milestone" :style="{ '--accent': brandHex(t.colour) }">
            <span class="milestone__dot" aria-hidden="true" />
            <p class="milestone__year">{{ t.year }}</p>
            <h3 class="milestone__title">{{ t.title }}</h3>
            <p class="milestone__body">{{ t.body }}</p>
          </li>
        </ol>
      </div>
    </section>

    <section id="governance" class="section">
      <div class="container gov">
        <div class="gov__text">
          <p class="eyebrow">Governance and accountability</p>
          <h2 class="h2">Transparent by design.</h2>
          <p v-if="about.governance" class="who__para">{{ about.governance }}</p>
          <div class="gov__actions">
            <NuxtLink to="/team#board" class="btn btn--navy">Meet the board</NuxtLink>
            <a href="#contact" class="btn btn--navy-outline">Contact the chair</a>
          </div>
        </div>
        <div v-if="about.reports.length" class="gov__docs">
          <h3 class="gov__docs-title">Reports and policies</h3>
          <DocLink v-for="r in about.reports" :key="r.id" :doc="r" :timezone="site?.timezone" />
        </div>
      </div>
    </section>

    <section class="people on-dark">
      <div class="container people__row">
        <div class="people__text">
          <h2 class="people__title">The people behind the hub</h2>
          <p class="people__lead">Meet our leadership, programme staff and board of directors.</p>
        </div>
        <div class="people__actions">
          <NuxtLink to="/team" class="btn btn--white">Meet our team</NuxtLink>
          <NuxtLink to="/events" class="btn btn--white-outline">Upcoming events</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.statements {
  border-bottom: 1px solid var(--rule);
}
.statements__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  gap: 48px;
  padding-top: 96px;
  padding-bottom: 96px;
}
.statement {
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.statement__text {
  font-size: 20px;
  line-height: 1.5;
  font-weight: 700;
}

.who {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 64px;
}
.who__text {
  flex: 1.3 1 520px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.who__para {
  font-size: 16px;
  line-height: 1.7;
  color: var(--text);
}
.glance {
  flex: 1 1 400px;
  padding: 32px;
}
.glance__title {
  margin-bottom: 8px;
  font-size: 18px;
}
.glance dl {
  margin: 0;
}
.glance__row {
  display: grid;
  grid-template-columns: 150px minmax(0, 1fr);
  gap: 16px;
  padding: 14px 0;
  border-top: 1px solid var(--rule);
}
.glance dt {
  font-size: 14px;
  font-weight: 700;
  color: var(--muted);
}
.glance dd {
  margin: 0;
  font-size: 15px;
  font-weight: 600;
}

.values {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(190px, 1fr));
  gap: 28px;
}
.value {
  padding-top: 18px;
  border-top: 4px solid var(--accent);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.value__name {
  font-size: 19px;
}
.value__short {
  font-size: 15px;
  line-height: 1.55;
  color: var(--text);
}

.milestones {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
}
.milestone {
  flex: 1 1 220px;
  display: flex;
  flex-direction: column;
  gap: 10px;
  padding-top: 20px;
  border-top: 2px solid var(--accent);
  position: relative;
}
.milestone__dot {
  display: none;
}
.milestone__year {
  font-size: 22px;
  font-weight: 800;
}
.milestone__title {
  font-size: 17px;
}
.milestone__body {
  font-size: 15px;
  line-height: 1.6;
  color: var(--text);
}

.gov {
  display: flex;
  flex-wrap: wrap;
  align-items: flex-start;
  gap: 64px;
}
.gov__text {
  flex: 1 1 460px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.gov__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
}
.gov__docs {
  flex: 1 1 460px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.gov__docs-title {
  margin-bottom: 4px;
  font-size: 18px;
}

.people {
  background: var(--teal);
  color: #fff;
}
.people__row {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 28px;
  padding-top: 64px;
  padding-bottom: 64px;
}
.people__text {
  flex: 1 1 520px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.people__title {
  color: #fff;
  font-size: 28px;
}
.people__lead {
  font-size: 17px;
  line-height: 1.6;
  color: #e3f2f1;
}
.people__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
}

@media (max-width: 760px) {
  .statements__grid {
    display: flex;
    flex-direction: column;
    gap: 0;
    padding-top: 28px;
    padding-bottom: 40px;
  }
  .statement {
    padding: 18px 0;
    border-top: 1px solid var(--rule);
    gap: 8px;
  }
  .statement__text {
    font-size: 18px;
    line-height: 1.45;
  }
  .section {
    padding-top: 48px;
    padding-bottom: 48px;
  }
  .who {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
  }
  .who__text,
  .glance,
  .gov__text,
  .gov__docs {
    flex: none;
  }
  .who__para {
    font-size: 15px;
    line-height: 1.65;
  }
  .glance {
    padding: 20px;
  }
  .glance__title {
    margin-bottom: 6px;
    font-size: 17px;
  }
  .glance__row {
    display: flex;
    flex-direction: column;
    gap: 2px;
    padding: 12px 0;
  }
  .glance dt {
    font-size: 13px;
  }
  .values {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .value {
    padding: 14px 0 14px 16px;
    border-top: 0;
    border-left: 4px solid var(--accent);
    background: #fff;
    gap: 2px;
  }
  .value__name {
    font-size: 17px;
  }
  .value__short {
    font-size: 14px;
  }
  .milestones {
    display: block;
    margin: 8px 0 0 6px;
  }
  .milestone {
    padding: 0 0 24px 28px;
    border-top: 0;
    border-left: 2px solid var(--field);
    gap: 2px;
  }
  .milestone__dot {
    display: block;
    position: absolute;
    left: -7px;
    top: 2px;
    width: 12px;
    height: 12px;
    border-radius: 50%;
    background: var(--accent);
  }
  .milestone__year {
    font-size: 18px;
  }
  .milestone__title {
    font-size: 15px;
  }
  .milestone__body {
    font-size: 14px;
  }
  .gov {
    flex-direction: column;
    align-items: stretch;
    gap: 20px;
  }
  /* MAbout lists the documents before the buttons. */
  .gov__text {
    display: contents;
  }
  .gov__actions {
    order: 2;
  }
  .gov__actions,
  .people__actions {
    flex-direction: column;
    gap: 10px;
  }
  .gov__actions .btn,
  .people__actions .btn {
    min-height: 50px;
    font-size: 16px;
  }
  .people__row {
    flex-direction: column;
    align-items: stretch;
    gap: 14px;
    padding-top: 40px;
    padding-bottom: 40px;
  }
  .people__text {
    flex: none;
  }
  .people__title {
    font-size: 24px;
  }
  .people__lead {
    font-size: 15px;
    color: #d7f0ef;
  }
}
</style>
