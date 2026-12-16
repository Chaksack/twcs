<script setup lang="ts">
const route = useRoute()
const { siteUrl } = useRuntimeConfig().public
useHead({ link: [{ rel: 'canonical', href: () => `${siteUrl}${route.path === '/' ? '' : route.path}` }] })
useSeoMeta({
  ogSiteName: 'Together We Can Support',
  ogType: 'website',
  ogImage: `${siteUrl}/images/logo-mark.png`,
})
</script>

<template>
  <div>
    <a class="skip-link" href="#main">Skip to content</a>
    <StripeBar :height="8" />
    <SiteHeader />
    <main id="main">
      <slot />
    </main>
    <SiteFooter />
  </div>
</template>
