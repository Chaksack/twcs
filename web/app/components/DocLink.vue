<script setup lang="ts">
/** A downloadable report or policy row with its file details. */
const props = defineProps<{ doc: CmsReport; timezone?: string }>()
const meta = computed(() => {
  if (props.doc.kind === 'policy') {
    const when = new Intl.DateTimeFormat('en-GB', { month: 'long', year: 'numeric', timeZone: props.timezone }).format(new Date(props.doc.updatedAt))
    return `PDF · Updated ${when}`
  }
  return fileSize(props.doc.size) || 'PDF'
})
</script>

<template>
  <a class="card doc" :href="doc.url" target="_blank" rel="noopener">
    <span class="doc__text">
      <span class="doc__title">{{ doc.title }}</span>
      <span class="doc__meta">{{ meta }}</span>
    </span>
    <svg aria-hidden="true" width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="#0E7C7B" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M12 4v12M6 10l6 6 6-6M5 20h14" /></svg>
  </a>
</template>

<style scoped>
.doc {
  min-height: 64px;
  padding: 18px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 16px;
}
.doc__text {
  display: flex;
  flex-direction: column;
  gap: 2px;
}
.doc__title {
  font-size: 16px;
  font-weight: 700;
}
.doc__meta {
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}
.doc svg {
  flex: none;
}
@media (max-width: 600px) {
  .doc {
    padding: 14px 16px;
    gap: 14px;
  }
  .doc__title {
    font-size: 15px;
  }
}
</style>
