<script setup lang="ts">
/** The navy band at the top of inner pages: breadcrumb, title, intro, optional picture and buttons. */
defineProps<{
  title: string
  intro?: string | null
  crumbs?: { label: string; to: string }[]
  current?: string
  image?: Img | null
}>()
</script>

<template>
  <section class="page-hero on-dark" :class="{ 'page-hero--image': image }">
    <div class="page-hero__row">
      <div class="page-hero__text-wrap">
        <div class="page-hero__text">
          <nav aria-label="Breadcrumb">
            <ol class="crumbs">
              <li><NuxtLink to="/">Home</NuxtLink></li>
              <template v-for="c in crumbs ?? []" :key="c.to">
                <li aria-hidden="true">/</li>
                <li><NuxtLink :to="c.to">{{ c.label }}</NuxtLink></li>
              </template>
              <li aria-hidden="true">/</li>
              <li aria-current="page">{{ current ?? title }}</li>
            </ol>
          </nav>
          <h1 class="page-hero__title">{{ title }}</h1>
          <p v-if="intro" class="page-hero__intro">{{ intro }}</p>
          <slot />
        </div>
      </div>
      <div v-if="image" class="page-hero__image">
        <img :src="image.url" :alt="image.alt" :width="image.width ?? undefined" :height="image.height ?? undefined" />
      </div>
    </div>
    <StripeBar :height="6" />
  </section>
</template>

<style scoped>
.page-hero {
  background: var(--navy);
  color: #fff;
}
.page-hero__row {
  display: flex;
  flex-wrap: wrap;
}
.page-hero__text-wrap {
  flex: 1 1 560px;
  display: flex;
  justify-content: center;
}
.page-hero--image .page-hero__text-wrap {
  justify-content: flex-end;
}
.page-hero__text {
  width: 100%;
  max-width: 1240px;
  padding: 72px var(--gutter) 80px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.page-hero--image .page-hero__text {
  max-width: 620px;
  padding-right: 56px;
}
.crumbs {
  list-style: none;
  margin: 0;
  padding: 0;
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  font-size: 14px;
  font-weight: 600;
  color: var(--on-navy);
}
.crumbs a {
  color: #fff;
}
.page-hero__title {
  color: #fff;
  font-size: clamp(2.3rem, 4vw, 3.3rem);
  line-height: 1.1;
  letter-spacing: -0.025em;
}
.page-hero__intro {
  max-width: 40rem;
  font-size: 18px;
  line-height: 1.65;
  color: var(--on-navy);
}
.page-hero__image {
  flex: 1 1 460px;
  min-height: 380px;
  position: relative;
}
.page-hero__image img {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}
@media (max-width: 600px) {
  .page-hero__text,
  .page-hero--image .page-hero__text {
    padding: 32px var(--gutter) 36px;
    gap: 16px;
  }
  .crumbs {
    font-size: 13px;
  }
  .page-hero__title {
    font-size: 36px;
  }
  .page-hero__intro {
    font-size: 16px;
  }
  .page-hero__image {
    flex-basis: 100%;
    min-height: 0;
    aspect-ratio: 4 / 3;
  }
}
</style>
