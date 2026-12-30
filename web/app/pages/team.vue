<script setup lang="ts">
const { data: team } = await useFetch<TeamData>('/api/cms/team', { key: 'team' })
const { data: site } = await useSite()

const intro =
  'A small professional staff team, a volunteer board of directors and a network of trained volunteers, working together to deliver for our community.'
useSeoMeta({ title: 'Our team', description: intro })

type Tab = 'all' | TeamGroup
const tabs: { key: Tab; label: string; short?: string }[] = [
  { key: 'all', label: 'Everyone' },
  { key: 'leadership', label: 'Leadership' },
  { key: 'staff', label: 'Programme staff' },
  { key: 'board', label: 'Board of directors', short: 'Board' },
]
const tab = ref<Tab>('all')

const members = computed(() => team.value?.members ?? [])
const group = (g: TeamGroup) => members.value.filter((m) => m.group === g)
const leadership = computed(() => group('leadership'))
const staff = computed(() => group('staff'))
const board = computed(() => group('board'))
const shows = (g: TeamGroup) => tab.value === 'all' || tab.value === g

const vacancies = computed(() => team.value?.vacancies ?? [])
const tz = computed(() => site.value?.timezone || 'Europe/London')
const contactHref = (m: TeamMember) => (m.email ? `mailto:${m.email}` : '#contact')
</script>

<template>
  <div v-if="team">
    <PageHero title="Our team" :intro="intro" />

    <section v-if="members.length" class="team">
      <div class="container team__inner">
        <div class="team__tabs hs" role="group" aria-label="Show">
          <button
            v-for="t in tabs"
            :key="t.key"
            type="button"
            class="chip team__tab"
            :aria-pressed="tab === t.key"
            @click="tab = t.key"
          >
            <template v-if="t.short">
              <span class="team__wide">{{ t.label }}</span><span class="team__narrow">{{ t.short }}</span>
            </template>
            <template v-else>{{ t.label }}</template>
          </button>
        </div>

        <div v-if="shows('leadership') && leadership.length" class="team__group">
          <div class="team__head">
            <p class="eyebrow">Leadership</p>
            <h2 class="team__h2">Senior leadership team</h2>
          </div>
          <div class="lead-grid">
            <article v-for="m in leadership" :key="m.id" class="lead-card">
              <div class="lead-card__shot">
                <img v-if="m.photo" :src="m.photo.url" :alt="m.photo.alt || m.name" class="shot" />
                <div v-else class="shot shot--empty" aria-hidden="true">Headshot</div>
              </div>
              <div class="lead-card__body">
                <h3 class="lead-card__name">{{ m.name }}</h3>
                <p class="role">{{ m.role }}</p>
                <p v-if="m.bio" class="lead-card__bio">{{ m.bio }}</p>
                <a :href="contactHref(m)" class="lead-card__link">{{ contactLabel(m.name) }}</a>
              </div>
            </article>
          </div>
        </div>

        <div v-if="shows('staff') && staff.length" class="team__group">
          <div class="team__head">
            <p class="eyebrow">Programme staff</p>
            <h2 class="team__h2">Delivery team</h2>
          </div>
          <ul class="people">
            <li v-for="m in staff" :key="m.id" class="person">
              <div class="person__shot">
                <img v-if="m.photo" :src="m.photo.url" :alt="m.photo.alt || m.name" class="shot" />
                <div v-else class="shot shot--empty" aria-hidden="true"><span>Headshot</span></div>
              </div>
              <div class="person__text">
                <h3 class="person__name">{{ m.name }}</h3>
                <p class="role">{{ m.role }}</p>
                <p v-if="m.area" class="person__area">{{ m.area }}</p>
              </div>
            </li>
          </ul>
        </div>

        <div v-if="shows('board') && board.length" id="board" class="team__group">
          <div class="team__head team__head--split">
            <div class="team__head">
              <p class="eyebrow">Governance</p>
              <h2 class="team__h2">Board of directors</h2>
            </div>
            <NuxtLink to="/about#governance" class="team__more team__wide">How we are governed →</NuxtLink>
          </div>
          <p class="team__intro">
            Our directors serve voluntarily. They bring experience from [sectors, e.g. finance, law, health, education
            and the local community] and hold the organisation to account for its community purpose.
          </p>
          <ul class="people">
            <li v-for="m in board" :key="m.id" class="person">
              <div class="person__shot">
                <img v-if="m.photo" :src="m.photo.url" :alt="m.photo.alt || m.name" class="shot" />
                <div v-else class="shot shot--empty" aria-hidden="true"><span>Headshot</span></div>
              </div>
              <div class="person__text">
                <h3 class="person__name">{{ m.name }}</h3>
                <p class="role">{{ m.role }}</p>
                <p v-if="m.area" class="person__area">{{ m.area }}</p>
              </div>
            </li>
          </ul>
          <NuxtLink to="/about#governance" class="team__more team__narrow">How we are governed →</NuxtLink>
        </div>
      </div>
    </section>

    <section class="section section--grey">
      <div class="container join">
        <div class="join__card">
          <p class="eyebrow">Careers</p>
          <h2 class="join__h2">Current vacancies</h2>
          <ul v-if="vacancies.length" class="jobs">
            <li v-for="v in vacancies" :key="v.id" class="job">
              <h3 class="job__title">{{ v.title }}</h3>
              <p v-if="v.hours || v.closingDate" class="job__meta">
                <span v-if="v.hours">{{ v.hours }}</span>
                <span v-if="v.hours && v.closingDate"> · </span>
                <span v-if="v.closingDate">Closes {{ eventDate(v.closingDate, tz).short }}</span>
              </p>
              <p v-if="v.summary" class="join__text">{{ v.summary }}</p>
              <a v-if="v.url" :href="v.url" class="job__link" target="_blank" rel="noopener">
                View role<span class="sr-only">: {{ v.title }} (opens in a new tab)</span> →
              </a>
            </li>
          </ul>
          <p class="join__text">
            <template v-if="!vacancies.length">There are no vacancies at present. </template>We advertise all paid
            roles here and through our partner networks.
          </p>
          <div class="join__actions">
            <a href="#contact" class="btn btn--navy">Register for job alerts</a>
          </div>
        </div>
        <div class="join__card">
          <p class="eyebrow">Volunteering</p>
          <h2 class="join__h2">Join our volunteer team</h2>
          <p class="join__text">
            Structured roles with full training, supervision and references. Give a few hours a month and build skills
            while you help others.
          </p>
          <div class="join__actions">
            <NuxtLink to="/#volunteer" class="btn btn--teal">Explore volunteer roles</NuxtLink>
          </div>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.team__inner {
  padding-top: 56px;
  padding-bottom: 96px;
  display: flex;
  flex-direction: column;
  gap: 48px;
}
.team__tabs {
  flex-wrap: wrap;
  gap: 8px;
  padding-bottom: 20px;
  border-bottom: 1px solid var(--rule);
}
.team__tab {
  min-height: 44px;
  padding: 0 18px;
  font-size: 15px;
}
.team__narrow {
  display: none;
}
.team__group {
  display: flex;
  flex-direction: column;
  gap: 24px;
  scroll-margin-top: 24px;
}
.team__head {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.team__head--split {
  flex-direction: row;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.team__h2 {
  font-size: 28px;
  font-weight: 800;
}
.team__more {
  font-size: 15px;
  font-weight: 700;
}
.team__intro {
  max-width: 46rem;
  font-size: 16px;
  line-height: 1.7;
  font-weight: 500;
  color: var(--text);
}
.role {
  font-size: 15px;
  font-weight: 700;
  color: var(--teal);
}

.shot {
  display: block;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.shot--empty {
  background: #e9edf2;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

.lead-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 480px), 1fr));
  gap: 24px;
}
.lead-card {
  display: flex;
  flex-wrap: wrap;
  overflow: hidden;
  background: #fff;
  border: 1px solid var(--rule);
  border-radius: 8px;
}
.lead-card__shot {
  flex: 0 1 240px;
  min-width: 200px;
  aspect-ratio: 4 / 5;
}
.lead-card__body {
  flex: 1 1 280px;
  padding: 28px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.lead-card__name {
  font-size: 22px;
  font-weight: 800;
}
.lead-card__bio {
  font-size: 15px;
  line-height: 1.65;
  font-weight: 500;
  color: var(--text);
}
.lead-card__link {
  margin-top: auto;
  font-size: 14px;
  font-weight: 700;
}

.people {
  list-style: none;
  margin: 0;
  padding: 0;
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
  gap: 20px;
}
.person {
  padding: 18px;
  display: flex;
  align-items: center;
  gap: 20px;
  background: #fff;
  border: 1px solid var(--rule);
  border-radius: 8px;
}
.person__shot {
  flex: 0 0 104px;
  aspect-ratio: 1 / 1;
}
.person__text {
  display: flex;
  flex-direction: column;
  gap: 4px;
  min-width: 0;
}
.person__name {
  font-size: 18px;
  font-weight: 800;
}
.person .role {
  font-size: 14px;
}
.person__area {
  font-size: 14px;
  line-height: 1.55;
  font-weight: 500;
  color: var(--text);
}

.join {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(100%, 340px), 1fr));
  gap: 24px;
}
.join__card {
  padding: 36px;
  display: flex;
  flex-direction: column;
  gap: 14px;
  background: #fff;
  border: 1px solid var(--rule);
  border-radius: 8px;
}
.join__h2 {
  font-size: 24px;
  font-weight: 800;
}
.join__text {
  font-size: 15px;
  line-height: 1.65;
  font-weight: 500;
  color: var(--text);
}
.join__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
}
.jobs {
  list-style: none;
  margin: 0;
  padding: 0;
  border-bottom: 1px solid var(--rule);
}
.job {
  padding: 16px 0;
  border-top: 1px solid var(--rule);
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.job__title {
  font-size: 18px;
  font-weight: 800;
}
.job__meta {
  font-size: 14px;
  font-weight: 700;
  color: var(--teal);
}
.job__link {
  font-size: 14px;
  font-weight: 700;
}

@media (max-width: 760px) {
  .team__inner {
    padding-top: 24px;
    padding-bottom: 48px;
    gap: 32px;
  }
  .team__tabs {
    flex-wrap: nowrap;
    margin: 0 calc(-1 * var(--gutter));
    padding: 0 var(--gutter);
    border-bottom: 0;
    scroll-padding-inline: var(--gutter);
  }
  .team__tab {
    padding: 0 16px;
    font-size: 14px;
  }
  .team__wide {
    display: none;
  }
  .team__narrow {
    display: inline;
  }
  .team__group {
    gap: 8px;
  }
  .team__h2 {
    font-size: 22px;
  }
  .eyebrow {
    font-size: 12px;
  }
  .team__intro {
    font-size: 14px;
    line-height: 1.6;
    margin-bottom: 6px;
  }
  .team__more {
    margin-top: 8px;
    font-size: 14px;
  }
  .role,
  .person .role {
    font-size: 14px;
  }

  .lead-grid {
    gap: 14px;
    margin-top: 6px;
  }
  .lead-card {
    display: grid;
    grid-template-columns: 84px 1fr;
    column-gap: 14px;
    padding: 18px;
  }
  .lead-card__shot {
    grid-row: 1 / span 2;
    min-width: 0;
    width: 84px;
    height: 84px;
    aspect-ratio: auto;
    border-radius: 6px;
    overflow: hidden;
  }
  .lead-card__shot .shot--empty {
    font-size: 11px;
  }
  /* Name and role sit beside the photo; bio and link run full width below. */
  .lead-card__body {
    display: contents;
  }
  .lead-card__name {
    grid-column: 2;
    align-self: end;
    font-size: 18px;
  }
  .lead-card__body > .role {
    grid-column: 2;
    align-self: start;
    margin-top: 2px;
  }
  .lead-card__bio,
  .lead-card__link {
    grid-column: 1 / -1;
    margin-top: 14px;
    font-size: 14px;
    line-height: 1.6;
  }

  .people {
    display: block;
    border-bottom: 1px solid var(--rule);
    margin-top: 6px;
  }
  .person {
    padding: 14px 0;
    gap: 14px;
    border: 0;
    border-top: 1px solid var(--rule);
    border-radius: 0;
    background: none;
  }
  .person__shot {
    flex: 0 0 64px;
    width: 64px;
    height: 64px;
    border-radius: 6px;
    overflow: hidden;
  }
  .person__shot .shot--empty span {
    display: none;
  }
  .person__text {
    gap: 1px;
  }
  .person__name {
    font-size: 16px;
  }
  .person .role {
    font-size: 13px;
  }
  .person__area {
    font-size: 13px;
    line-height: 1.4;
  }

  .join {
    gap: 20px;
  }
  .join__card {
    padding: 22px;
    gap: 10px;
  }
  .join__h2 {
    font-size: 20px;
  }
  .join__text {
    font-size: 14px;
    line-height: 1.6;
  }
  .join__actions .btn {
    width: 100%;
    min-height: 50px;
  }
}
</style>
