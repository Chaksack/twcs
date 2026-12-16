<script setup lang="ts">
const props = defineProps<{ slides: Slide[]; autoplaySeconds: number }>()

const index = ref(0)
const playing = ref(true)
const count = computed(() => props.slides.length)
const slide = computed(() => props.slides[index.value] ?? props.slides[0])

const go = (i: number) => (index.value = (i + count.value) % count.value)

let timer: ReturnType<typeof setInterval> | undefined
const stop = () => clearInterval(timer)
const start = () => {
  stop()
  if (playing.value && count.value > 1) timer = setInterval(() => go(index.value + 1), props.autoplaySeconds * 1000)
}
watch(playing, start)

let motion: MediaQueryList | undefined
const onMotion = () => (playing.value = !motion?.matches)
onMounted(() => {
  // Don't auto-advance for people who have asked for reduced motion.
  motion = window.matchMedia('(prefers-reduced-motion: reduce)')
  onMotion()
  motion.addEventListener('change', onMotion)
  start()
})
onBeforeUnmount(() => {
  stop()
  motion?.removeEventListener('change', onMotion)
})
</script>

<template>
  <section class="hero" aria-roledescription="carousel" aria-label="Life at the hub">
    <Transition name="fade">
      <img
        v-if="slide?.image"
        :key="index"
        class="hero__img"
        :src="slide.image.url"
        :alt="slide.image.alt"
        :fetchpriority="index === 0 ? 'high' : undefined"
      />
    </Transition>

    <div class="container hero__inner">
      <div class="hero__panel" aria-live="polite">
        <p class="eyebrow hero__eyebrow">{{ slide?.eyebrow }}</p>
        <h1 class="hero__title">{{ slide?.title }}</h1>
        <p class="hero__body">{{ slide?.body }}</p>
        <div class="hero__actions">
          <a href="#finder" class="btn btn--amber">Find support</a>
          <NuxtLink to="/get-involved#volunteer" class="btn btn--ghost">Volunteer with us</NuxtLink>
        </div>
      </div>

      <div v-if="count > 1" class="hero__controls">
        <button type="button" class="hero__btn" aria-label="Previous photo" @click="go(index - 1)">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M15 18l-6-6 6-6" /></svg>
        </button>
        <button
          v-for="(s, i) in slides"
          :key="i"
          type="button"
          class="hero__dotbtn"
          :aria-label="`Show photo ${i + 1}: ${s.eyebrow}`"
          :aria-current="i === index"
          @click="go(i)"
        >
          <span class="hero__dot" :class="{ 'is-on': i === index }" />
        </button>
        <button type="button" class="hero__btn" aria-label="Next photo" @click="go(index + 1)">
          <svg aria-hidden="true" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9 18l6-6-6-6" /></svg>
        </button>
        <button
          type="button"
          class="hero__btn hero__btn--outline"
          :aria-label="playing ? 'Pause slideshow' : 'Play slideshow'"
          @click="playing = !playing"
        >
          <svg v-if="playing" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round"><path d="M9 5v14M15 5v14" /></svg>
          <svg v-else aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="currentColor"><path d="M8 5l11 7-11 7z" /></svg>
        </button>
      </div>
    </div>
  </section>
</template>

<style scoped>
.hero {
  position: relative;
  min-height: 640px;
  background: var(--navy);
  overflow: hidden;
  display: flex;
  align-items: flex-end;
}
.hero__img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center 35%;
}
.hero__inner {
  position: relative;
  width: 100%;
  padding-top: 120px;
  padding-bottom: 48px;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}
.hero__panel {
  flex: 0 1 620px;
  padding: 40px;
  border-radius: 24px;
  background: rgba(27, 42, 65, 0.94);
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 18px;
}
.hero__eyebrow {
  color: var(--amber);
}
.hero__title {
  font-size: clamp(2.3rem, 4.6vw, 3.6rem);
  line-height: 1.05;
  font-weight: 800;
  letter-spacing: -0.03em;
}
.hero__body {
  font-size: 18px;
  line-height: 1.55;
  color: var(--on-navy);
}
.hero__actions {
  display: flex;
  flex-wrap: wrap;
  gap: 12px;
  margin-top: 4px;
}
.hero__controls {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 10px;
  border-radius: 999px;
  background: rgba(27, 42, 65, 0.94);
}
.hero__btn {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  border: 0;
  background: #fff;
  color: var(--navy);
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.hero__btn--outline {
  border: 2px solid #fff;
  background: transparent;
  color: #fff;
}
.hero__dotbtn {
  width: 44px;
  height: 44px;
  border: 0;
  background: transparent;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
}
.hero__dot {
  width: 10px;
  height: 10px;
  border-radius: 5px;
  background: #fff;
  transition: width 0.2s ease;
}
.hero__dot.is-on {
  width: 28px;
  background: var(--amber);
}
@media (max-width: 600px) {
  .hero__panel {
    padding: 28px;
  }
}
</style>
