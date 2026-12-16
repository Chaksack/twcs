<script setup lang="ts">
const { data: team } = await useFetch<TeamMember[]>('/api/cms/team', { key: 'team', default: () => [] })

useSeoMeta({
  title: 'Our team',
  description: 'Meet the staff, directors and volunteers behind the TWCS community hub.',
})

const tabs = [
  { key: 'all', label: 'Everyone' },
  { key: 'staff', label: 'Staff team' },
  { key: 'board', label: 'Board of directors' },
] as const
const tab = ref<(typeof tabs)[number]['key']>('all')

const staff = computed(() => team.value.filter((m) => m.group === 'staff'))
const board = computed(() => team.value.filter((m) => m.group === 'board'))
</script>

<template>
  <div>
    <section class="container stack" style="gap: 20px; padding-top: 72px; padding-bottom: 40px">
      <p class="eyebrow">Our team</p>
      <h1 class="display">The hands behind the hub.</h1>
      <p class="lead-lg" style="max-width: 42rem">
        A small staff team, a volunteer board of directors and dozens of volunteers, all working so that no one in our
        community faces things alone.
      </p>
      <StripeBar :height="6" width="160px" rounded />
    </section>

    <section class="container stack" style="gap: 32px; padding-top: 16px; padding-bottom: 88px">
      <div role="tablist" aria-label="Show" class="chips">
        <button
          v-for="t in tabs"
          :key="t.key"
          type="button"
          role="tab"
          class="chip chip--lg"
          :aria-selected="tab === t.key"
          @click="tab = t.key"
        >
          {{ t.label }}
        </button>
      </div>

      <div v-if="tab !== 'board' && staff.length" class="stack" style="gap: 20px">
        <h2 style="font-size: 30px; font-weight: 800">Staff team</h2>
        <div class="team-grid">
          <TeamCard v-for="m in staff" :key="m.id" :member="m" />
        </div>
      </div>

      <div v-if="tab !== 'staff' && board.length" class="stack" style="gap: 20px; margin-top: 24px">
        <h2 style="font-size: 30px; font-weight: 800">Board of directors</h2>
        <p class="muted" style="max-width: 44rem; font-size: 17px; line-height: 1.6">
          Our directors give their time voluntarily and make sure TWCS stays true to its purpose as a Community
          Interest Company.
        </p>
        <div class="team-grid">
          <TeamCard v-for="m in board" :key="m.id" :member="m" />
        </div>
      </div>
    </section>

    <section class="bg-teal">
      <div class="container cta">
        <div class="stack" style="flex: 1 1 520px; gap: 12px">
          <h2 style="font-size: 34px; line-height: 1.15; font-weight: 800">Want to put your hand in?</h2>
          <p style="font-size: 18px; line-height: 1.6; color: #e3f2f1">
            We advertise paid roles here when they come up. Volunteers are welcome all year round.
          </p>
        </div>
        <div class="chips" style="gap: 12px">
          <NuxtLink to="/get-involved#volunteer" class="btn btn--white">Volunteer with us</NuxtLink>
          <NuxtLink to="/contact?topic=Volunteering" class="btn btn--ghost">Ask about vacancies</NuxtLink>
        </div>
      </div>
    </section>
  </div>
</template>

<style scoped>
.team-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
  gap: 20px;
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
</style>
