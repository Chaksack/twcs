<script setup lang="ts">
const { data: site } = await useSite()
const links = [
  { to: '/#finder', label: 'Get support' },
  { to: '/events', label: 'Events' },
  { to: '/get-involved', label: 'Get involved' },
  { to: '/about', label: 'About us' },
  { to: '/team', label: 'Our team' },
]
</script>

<template>
  <footer class="footer">
    <div class="container footer__inner">
      <div class="footer__top">
        <NuxtLink to="/" class="footer__logo" aria-label="TWCS home">
          <img src="/images/logo-mark-light.png" alt="" width="64" height="72" />
          <img src="/images/wordmark-light.svg" alt="TWCS Together We Can Support" width="153" height="64" />
        </NuxtLink>
        <nav aria-label="Footer" class="footer__nav">
          <div class="footer__col">
            <p class="footer__heading">Explore</p>
            <NuxtLink v-for="l in links" :key="l.to" :to="l.to" class="footer__link">{{ l.label }}</NuxtLink>
          </div>
          <div class="footer__col">
            <p class="footer__heading">Visit</p>
            <p class="footer__address">
              {{ site?.streetAddress }}<br />
              {{ site?.townPostcode }}<br />
              {{ site?.phone }}
            </p>
            <NuxtLink to="/contact" class="footer__link">Directions and contact</NuxtLink>
          </div>
        </nav>
      </div>
      <StripeBar :height="6" rounded />
      <p class="footer__legal">
        Together We Can Support CIC · Registered in {{ site?.registeredIn }}, company no. {{ site?.companyNumber }}
        <template v-if="site?.privacyPolicyUrl">
          · <a :href="site.privacyPolicyUrl">Privacy policy</a>
        </template>
        <template v-if="site?.photoCredit"> · {{ site.photoCredit }}</template>
      </p>
    </div>
  </footer>
</template>

<style scoped>
.footer {
  background: var(--navy);
  color: var(--on-navy);
}
.footer__inner {
  padding-top: 64px;
  padding-bottom: 40px;
  display: flex;
  flex-direction: column;
  gap: 40px;
}
.footer__top {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 40px;
}
.footer__logo {
  display: flex;
  align-items: center;
  gap: 12px;
  align-self: flex-start;
}
.footer__logo img:first-child {
  height: 72px;
  width: 64px;
}
.footer__logo img:last-child {
  height: 64px;
  width: 153px;
}
.footer__nav {
  display: flex;
  flex-wrap: wrap;
  gap: 40px;
}
.footer__col {
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.footer__heading {
  font-size: 13px;
  font-weight: 700;
  letter-spacing: 0.12em;
  text-transform: uppercase;
  color: var(--amber);
}
.footer__link {
  color: #fff;
  font-size: 16px;
  font-weight: 600;
  text-decoration: none;
}
.footer__link:hover {
  color: var(--amber);
}
.footer__address {
  font-size: 16px;
  line-height: 1.6;
}
.footer__legal {
  font-size: 14px;
  line-height: 1.6;
}
.footer__legal a {
  color: #fff;
}
</style>
