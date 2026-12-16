<script setup lang="ts">
const props = defineProps<{ sessions: Session[] }>()
const { data: site } = await useSite()

const days: { key: Weekday; label: string }[] = [
  { key: 'mon', label: 'Mon' },
  { key: 'tue', label: 'Tue' },
  { key: 'wed', label: 'Wed' },
  { key: 'thu', label: 'Thu' },
  { key: 'fri', label: 'Fri' },
  { key: 'sat', label: 'Sat' },
]

// Shared with the support finder's “See it in What’s on” button.
const selected = useState<Weekday | null>('whatsOnDay', () => null)
const today = ref<Weekday | null>(null)
onMounted(() => {
  const { day } = hubNow(site.value?.timezone ?? 'Europe/London')
  today.value = day === 0 ? null : weekdayKey(day)
  if (!selected.value) selected.value = today.value ?? 'mon'
})
const day = computed<Weekday>(() => selected.value ?? 'mon')

const list = computed(() =>
  props.sessions.filter((s) => s.days.includes(day.value)).sort((a, b) => a.startTime.localeCompare(b.startTime)),
)
</script>

<template>
  <section id="whatson" class="bg-white">
    <div class="container section stack" style="gap: 28px">
      <div class="whatson__head">
        <div class="stack" style="gap: 12px">
          <p class="eyebrow">What’s on this week</p>
          <h2 class="h2">Something for everyone, every day.</h2>
        </div>
        <p class="small">All sessions are free · just turn up</p>
      </div>

      <div role="tablist" aria-label="Day" class="chips">
        <button
          v-for="d in days"
          :id="`tab-${d.key}`"
          :key="d.key"
          type="button"
          role="tab"
          class="chip chip--lg"
          :aria-selected="d.key === day"
          aria-controls="whatson-panel"
          @click="selected = d.key"
        >
          {{ d.label }}<template v-if="d.key === today"> · today</template>
        </button>
      </div>

      <div id="whatson-panel" role="tabpanel" :aria-labelledby="`tab-${day}`" class="whatson__grid">
        <div v-for="s in list" :key="s.id" class="session lift">
          <span class="session__bar" :style="{ background: colour(s.colour).bg }" />
          <div class="stack" style="gap: 6px">
            <p class="session__time">{{ fmtRange(s.startTime, s.endTime) }}</p>
            <h3 class="session__name">{{ s.name }}</h3>
            <p class="session__desc">{{ s.description }}</p>
          </div>
        </div>
        <p v-if="!list.length" class="lead">No regular sessions on this day.</p>
      </div>
    </div>
  </section>
</template>

<style scoped>
.whatson__head {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  align-items: flex-end;
  gap: 16px;
}
.whatson__grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 16px;
}
.session {
  padding: 24px;
  border-radius: 18px;
  background: var(--cream);
  display: flex;
  gap: 16px;
  align-items: flex-start;
}
.session__bar {
  flex-shrink: 0;
  width: 14px;
  height: 52px;
  border-radius: 7px;
}
.session__time {
  font-size: 15px;
  font-weight: 700;
  color: var(--teal);
}
.session__name {
  font-size: 20px;
  font-weight: 800;
}
.session__desc {
  font-size: 15px;
  line-height: 1.5;
  color: var(--muted);
}
</style>
