<script setup lang="ts">
const { data: site } = await useSite()
const route = useRoute()
const open = ref(false)

const desktop = [
  { label: 'About', to: '/about' },
  { label: 'Programmes', to: '/#programmes' },
  { label: 'Events', to: '/events' },
  { label: 'Blog', to: '/blog' },
  { label: 'Media', to: '/media' },
  { label: 'Our team', to: '/team' },
  { label: 'Contact', to: '#contact' },
]
const mobile = [
  { label: 'Home', to: '/' },
  { label: 'About', to: '/about' },
  { label: 'Events', to: '/events' },
  { label: 'Blog', to: '/blog' },
  { label: 'Media centre', to: '/media' },
  { label: 'Our team', to: '/team' },
  { label: 'Programmes', to: '/#programmes' },
]
/** Blog posts count as the Blog section. */
const current = (to: string) =>
  to === route.path || (to === '/blog' && route.path.startsWith('/blog/')) ? 'page' : undefined

watch(() => route.fullPath, () => (open.value = false))
const onKey = (e: KeyboardEvent) => {
  if (e.key === 'Escape' && open.value) open.value = false
}
onMounted(() => window.addEventListener('keydown', onKey))
onBeforeUnmount(() => window.removeEventListener('keydown', onKey))
</script>

<template>
  <header class="site-header">
    <div class="container site-header__bar">
      <NuxtLink to="/" class="logo" aria-label="TWCShub home">
        <img src="/images/twcshub-mark.png" alt="" width="43" height="48" class="logo__mark" />
        <img src="/images/twcshub-wordmark.svg" alt="TWCShub, Together We Can Support" width="165" height="46" class="logo__word" />
      </NuxtLink>

      <nav aria-label="Main" class="site-nav">
        <NuxtLink v-for="l in desktop" :key="l.label" :to="l.to" class="site-nav__link" :aria-current="current(l.to)">{{ l.label }}</NuxtLink>
      </nav>
      <div class="site-header__actions">
        <NuxtLink to="/#volunteer" class="btn btn--navy-outline">Volunteer</NuxtLink>
        <NuxtLink to="/#programmes" class="btn btn--teal">Get support</NuxtLink>
      </div>

      <button
        type="button"
        class="menu-btn"
        :aria-expanded="open"
        aria-controls="mobile-menu"
        :aria-label="open ? 'Close menu' : 'Open menu'"
        @click="open = !open"
      >
        <svg v-if="!open" aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M4 7h16M4 12h16M4 17h16" /></svg>
        <svg v-else aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><path d="M6 6l12 12M18 6L6 18" /></svg>
        <span>Menu</span>
      </button>
    </div>

    <nav v-if="open" id="mobile-menu" aria-label="Main" class="mobile-menu">
      <NuxtLink v-for="l in mobile" :key="l.label" :to="l.to" class="mobile-menu__link" :aria-current="current(l.to)">
        {{ l.label }}
        <svg aria-hidden="true" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="#9AA4B2" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M9 6l6 6-6 6" /></svg>
      </NuxtLink>
      <div class="mobile-menu__actions">
        <NuxtLink to="/#programmes" class="btn btn--teal btn--lg">Get support</NuxtLink>
        <NuxtLink to="/#volunteer" class="btn btn--navy-outline btn--lg">Volunteer</NuxtLink>
      </div>
      <p class="mobile-menu__contact">{{ site?.phone || '[Phone number]' }} · {{ site?.email || '[Email address]' }}</p>
    </nav>
  </header>
</template>

<style scoped>
.site-header {
  background: #fff;
  border-bottom: 1px solid var(--rule);
}
.site-header__bar {
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 16px 32px;
  padding-top: 18px;
  padding-bottom: 18px;
}
.logo {
  display: flex;
  align-items: center;
  gap: 8px;
  text-decoration: none;
  flex: none;
}
.logo__mark {
  height: 48px;
  width: auto;
}
.logo__word {
  height: 46px;
  width: auto;
}
.site-nav {
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  gap: 4px 26px;
}
.site-nav__link {
  padding: 12px 0;
  font-size: 15px;
  font-weight: 600;
  color: var(--navy);
  text-decoration: none;
}
.site-nav__link:hover,
.site-nav__link[aria-current='page'] {
  color: var(--teal);
}
.site-nav__link[aria-current='page'] {
  box-shadow: inset 0 -2px 0 var(--teal);
}
.site-header__actions {
  display: flex;
  gap: 10px;
}
.menu-btn {
  display: none;
  height: 44px;
  padding: 0 14px;
  border-radius: 6px;
  border: 1.5px solid var(--navy);
  background: #fff;
  color: var(--navy);
  font-size: 14px;
  font-weight: 700;
  align-items: center;
  gap: 8px;
  cursor: pointer;
}
.mobile-menu {
  display: flex;
  flex-direction: column;
  padding: 8px var(--gutter) 28px;
  border-top: 1px solid var(--rule);
}
.mobile-menu__link {
  min-height: 52px;
  padding: 0 4px;
  border-bottom: 1px solid var(--rule);
  display: flex;
  align-items: center;
  justify-content: space-between;
  font-size: 18px;
  font-weight: 700;
  color: var(--navy);
  text-decoration: none;
}
.mobile-menu__link[aria-current='page'] {
  font-weight: 800;
  color: var(--teal);
}
.mobile-menu__actions {
  display: flex;
  flex-direction: column;
  gap: 10px;
  margin-top: 22px;
}
.mobile-menu__contact {
  margin-top: 18px;
  font-size: 13px;
  font-weight: 600;
  color: var(--muted);
}

@media (max-width: 1180px) {
  .site-nav {
    gap: 4px 18px;
  }
}
@media (max-width: 1080px) {
  .site-nav,
  .site-header__actions {
    display: none;
  }
  .menu-btn {
    display: flex;
  }
}
@media (min-width: 1081px) {
  .mobile-menu {
    display: none;
  }
}
@media (max-width: 600px) {
  .site-header__bar {
    padding-top: 12px;
    padding-bottom: 12px;
  }
  .logo {
    gap: 6px;
  }
  .logo__mark {
    height: 36px;
  }
  .logo__word {
    height: 34px;
  }
}
</style>
