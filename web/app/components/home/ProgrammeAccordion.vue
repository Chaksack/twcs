<script setup lang="ts">
/** Mobile: one programme open at a time, the first open to start with. */
defineProps<{ programmes: Programme[] }>()
const open = ref(0)
const learnMore = (p: Programme) => (p.title === 'Volunteering' ? '#volunteer' : '#contact')
</script>

<template>
  <div class="acc">
    <div v-for="(p, i) in programmes" :key="p.id" class="acc__item">
      <h3 class="acc__h">
        <button
          :id="`prog-btn-${p.id}`"
          type="button"
          class="acc__btn"
          :aria-expanded="open === i"
          :aria-controls="`prog-panel-${p.id}`"
          @click="open = open === i ? -1 : i"
        >
          <span class="acc__label">
            <span class="acc__dot" aria-hidden="true" :style="{ background: brandHex(p.colour) }" />
            {{ p.title }}
          </span>
          <span class="acc__sign" aria-hidden="true">{{ open === i ? '−' : '+' }}</span>
        </button>
      </h3>
      <div v-show="open === i" :id="`prog-panel-${p.id}`" role="region" :aria-labelledby="`prog-btn-${p.id}`" class="acc__panel">
        <p class="acc__desc">{{ p.description }}</p>
        <p v-if="p.schedule" class="acc__when">{{ p.schedule }}</p>
        <a :href="learnMore(p)" class="acc__more">Learn more →</a>
      </div>
    </div>
  </div>
</template>

<style scoped>
.acc {
  border-top: 1px solid var(--rule);
}
.acc__item {
  border-bottom: 1px solid var(--rule);
}
.acc__h {
  font-size: inherit;
}
.acc__btn {
  width: 100%;
  min-height: 62px;
  padding: 14px 0;
  border: 0;
  background: transparent;
  display: flex;
  justify-content: space-between;
  align-items: center;
  gap: 12px;
  text-align: left;
  cursor: pointer;
}
.acc__label {
  display: flex;
  align-items: center;
  gap: 12px;
  font-size: 17px;
  font-weight: 800;
  color: var(--navy);
}
.acc__dot {
  width: 10px;
  height: 10px;
  border-radius: 3px;
  flex: none;
}
.acc__sign {
  flex: none;
  width: 30px;
  height: 30px;
  border-radius: 6px;
  background: #f1f4f7;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 18px;
  font-weight: 700;
  color: var(--navy);
}
.acc__panel {
  padding: 0 0 18px 22px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.acc__desc {
  font-size: 15px;
  line-height: 1.6;
  color: var(--text);
}
.acc__when {
  font-size: 13px;
  font-weight: 700;
  color: var(--muted);
}
.acc__more {
  font-size: 14px;
  font-weight: 700;
}
</style>
