<script setup lang="ts">
const props = defineProps<{ needs: SupportNeed[] }>()
const selected = ref(0)
const need = computed(() => props.needs[selected.value])
const whatsOnDay = useState<Weekday | null>('whatsOnDay', () => null)
</script>

<template>
  <section id="finder" class="bg-white">
    <div class="container section stack" style="gap: 32px">
      <div id="support" class="stack measure" style="gap: 12px">
        <p class="eyebrow">Get support</p>
        <h2 class="h2">What would help right now?</h2>
        <p class="lead">
          Pick what’s on your mind and we’ll show you where to start. Our support is free and open to everyone in the
          community.
        </p>
      </div>

      <div role="group" aria-label="I’m looking for help with" class="chips" style="gap: 10px">
        <button
          v-for="(n, i) in needs"
          :key="n.id"
          type="button"
          class="chip chip--lg"
          :aria-pressed="i === selected"
          @click="selected = i"
        >
          {{ n.label }}
        </button>
      </div>

      <Transition name="fade" mode="out-in">
        <div v-if="need" :key="need.id" class="suggest" aria-live="polite">
          <div class="suggest__bar" :style="{ background: colour(need.colour).bg }" />
          <div class="suggest__what">
            <p class="eyebrow" style="color: var(--muted-2)">We suggest</p>
            <h3 class="suggest__title">{{ need.service }}</h3>
            <p class="lead">{{ need.description }}</p>
          </div>
          <div class="suggest__when">
            <p class="small">When</p>
            <p class="suggest__time">{{ need.when }}</p>
            <a href="#whatson" class="btn btn--navy self-start" @click="whatsOnDay = need.day">See it in What’s on</a>
          </div>
        </div>
      </Transition>
    </div>
  </section>
</template>

<style scoped>
.suggest {
  display: flex;
  flex-wrap: wrap;
  border-radius: 24px;
  overflow: hidden;
  background: var(--cream);
}
.suggest__bar {
  flex: 0 0 12px;
}
.suggest__what {
  flex: 1 1 420px;
  padding: 36px;
  display: flex;
  flex-direction: column;
  gap: 12px;
}
.suggest__title {
  font-size: 30px;
  line-height: 1.15;
  font-weight: 800;
}
.suggest__when {
  flex: 1 1 300px;
  padding: 36px;
  display: flex;
  flex-direction: column;
  justify-content: center;
  gap: 14px;
  border-left: 1px solid var(--line);
}
.suggest__time {
  font-size: 20px;
  font-weight: 800;
}
@media (max-width: 760px) {
  .suggest__when {
    border-left: 0;
    border-top: 1px solid var(--line);
  }
}
</style>
