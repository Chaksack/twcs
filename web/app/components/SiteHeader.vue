<script setup lang="ts">
const route = useRoute()
const links = [
  { to: '/#finder', label: 'Get support' },
  { to: '/events', label: 'Events' },
  { to: '/get-involved', label: 'Get involved' },
  { to: '/about', label: 'About us' },
  { to: '/contact', label: 'Visit us' },
]
const isCurrent = (to: string) => !to.includes('#') && route.path === to
</script>

<template>
  <header class="header">
    <div class="container header__inner">
      <NuxtLink to="/" class="header__logo" aria-label="TWCS home">
        <img src="/images/logo-mark.png" alt="" width="50" height="56" />
        <img src="/images/wordmark.svg" alt="TWCS Together We Can Support" width="119" height="50" />
      </NuxtLink>
      <OpenBadge v-if="route.path === '/'" />
      <nav aria-label="Main" class="header__nav">
        <NuxtLink
          v-for="l in links"
          :key="l.to"
          :to="l.to"
          class="header__link"
          :aria-current="isCurrent(l.to) ? 'page' : undefined"
        >
          {{ l.label }}
        </NuxtLink>
        <NuxtLink to="/get-involved#donate" class="btn btn--navy header__donate">Donate</NuxtLink>
      </nav>
    </div>
  </header>
</template>

<style scoped>
.header {
  background: #fff;
  border-bottom: 1px solid var(--line);
}
.header__inner {
  padding-top: 16px;
  padding-bottom: 16px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 16px;
}
.header__logo {
  display: flex;
  align-items: center;
  gap: 10px;
  text-decoration: none;
}
.header__logo img:first-child {
  height: 56px;
  width: 50px;
}
.header__logo img:last-child {
  height: 50px;
  width: 119px;
}
.header__nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 6px;
}
.header__link {
  padding: 12px 14px;
  font-size: 16px;
  font-weight: 600;
  color: var(--navy);
  text-decoration: none;
}
.header__link:hover {
  color: var(--teal);
}
.header__link[aria-current='page'] {
  box-shadow: inset 0 -3px 0 var(--amber);
}
.header__donate {
  margin-left: 8px;
  min-height: 48px;
  padding: 0 22px;
  font-size: 16px;
}
</style>
