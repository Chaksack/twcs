<script setup lang="ts">
const route = useRoute()
const { siteUrl } = useRuntimeConfig().public
useHead({ link: [{ rel: 'canonical', href: () => `${siteUrl}${route.path === '/' ? '' : route.path}` }] })
useSeoMeta({
  ogSiteName: 'TWCShub — Together We Can Support',
  ogType: 'website',
  ogImage: `${siteUrl}/images/twcshub-mark.png`,
})
</script>

<template>
  <div>
    <a class="skip-link" href="#main">Skip to content</a>
    <TopBar />
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
