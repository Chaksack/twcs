<script setup lang="ts">
/** “Register” when the event has a sign-up link, otherwise “Add to calendar”. */
const props = defineProps<{ event: CmsEvent; primary?: boolean }>()
const label = computed(() => (props.event.registrationUrl ? (props.primary ? 'Register to attend' : 'Register') : 'Add to calendar'))
</script>

<template>
  <a
    v-if="event.registrationUrl"
    :href="event.registrationUrl"
    target="_blank"
    rel="noopener"
    class="btn"
    :class="primary ? 'btn--teal btn--lg' : 'ev-btn'"
  >
    {{ label }}<span class="sr-only"> for {{ event.title }} (opens in a new tab)</span>
  </a>
  <a v-else :href="`/api/calendar/${event.id}`" class="btn" :class="primary ? 'btn--teal btn--lg' : 'ev-btn'" download>
    {{ label }}<span class="sr-only">: {{ event.title }}</span>
  </a>
</template>

<style scoped>
.ev-btn {
  flex: 0 0 auto;
  min-height: 46px;
  padding: 0 20px;
  border-color: var(--teal);
  background: #fff;
  color: var(--teal);
}
.ev-btn:hover {
  background: var(--teal);
  color: #fff;
}
</style>
