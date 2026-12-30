<script setup lang="ts">
/** The line icons from the design, one per programme in order. */
const props = defineProps<{ index: number; colour?: string }>()
const icons = [
  '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M8 7V5a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2M3 13h18"/>',
  '<circle cx="9" cy="7" r="3"/><circle cx="17" cy="9" r="2.5"/><path d="M3 20c0-3.3 2.7-6 6-6s6 2.7 6 6M15 20c0-2.2 1.3-4.2 3.2-5"/>',
  '<path d="M12 20s-7-4.4-7-10a4 4 0 0 1 7-2.6A4 4 0 0 1 19 10c0 5.6-7 10-7 10z"/>',
  '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
  '<path d="M7 11V7a2 2 0 0 1 4 0v4M11 10V5a2 2 0 0 1 4 0v5M15 10V7a2 2 0 0 1 4 0v6a7 7 0 0 1-7 7h-1a6 6 0 0 1-5.2-3l-2.3-4a1.6 1.6 0 0 1 2.7-1.7L7 13"/>',
]
const paths = computed(() => icons[props.index % icons.length])
</script>

<template>
  <!-- eslint-disable-next-line vue/no-v-html -->
  <svg aria-hidden="true" width="36" height="36" viewBox="0 0 24 24" fill="none" :stroke="colour ?? '#0E7C7B'" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" v-html="paths" />
</template>
