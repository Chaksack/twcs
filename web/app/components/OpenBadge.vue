<script setup lang="ts">
/**
 * "Open now · until 5pm" / "Closed · opens tomorrow at 9am".
 * Worked out in the visitor's browser (pages are cached), and refreshed every minute.
 */
const props = withDefaults(defineProps<{ size?: 'sm' | 'md' }>(), { size: 'sm' })
const { data: site } = await useSite()

const now = ref<Date | null>(null)
let timer: ReturnType<typeof setInterval> | undefined
onMounted(() => {
  now.value = new Date()
  timer = setInterval(() => (now.value = new Date()), 60_000)
})
onBeforeUnmount(() => clearInterval(timer))

const status = computed(() => (site.value && now.value ? openStatus(site.value, now.value) : null))
const fallback = computed(() =>
  site.value ? `Mon–Fri ${fmtTime(site.value.weekdayOpen)}–${fmtTime(site.value.weekdayClose)}` : 'Opening hours',
)
</script>

<template>
  <p
    class="badge"
    :class="[`badge--${props.size}`, status ? (status.open ? 'is-open' : 'is-closed') : '']"
    aria-live="polite"
  >
    <span class="badge__dot" aria-hidden="true" />
    {{ status?.text ?? fallback }}
  </p>
</template>

<style scoped>
.badge {
  display: inline-flex;
  align-items: center;
  gap: 8px;
  padding: 8px 14px;
  border-radius: 999px;
  background: #efece5;
  font-size: 14px;
  font-weight: 700;
  color: var(--navy);
}
.badge--md {
  font-size: 15px;
  align-self: flex-start;
}
.badge__dot {
  width: 10px;
  height: 10px;
  border-radius: 50%;
  background: var(--muted-2);
}
.is-open {
  background: #e3f1e6;
}
.is-open .badge__dot {
  background: var(--green);
}
.is-closed {
  background: #fbe7e1;
}
.is-closed .badge__dot {
  background: var(--coral);
}
</style>
