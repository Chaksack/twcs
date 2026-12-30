<script setup lang="ts">
const { data: site } = await useSite()
const legal = computed(
  () => `Registered in ${site.value?.registeredIn || '[country]'}, no. ${site.value?.companyNumber || '[company number]'}`,
)
const hours = computed(() => `Mon–Fri ${site.value?.weekdayOpen || '[open]'}–${site.value?.weekdayClose || '[close]'}`)
</script>

<template>
  <div class="topbar">
    <div class="container topbar__inner">
      <p>
        Community Interest Company<span class="topbar__wide"> · {{ legal }}</span>
      </p>
      <p class="topbar__right">
        <a v-if="site?.phone" class="topbar__wide" :href="`tel:${site.phone.replace(/[^\d+]/g, '')}`">{{ site.phone }}</a>
        <span v-else class="topbar__wide">[Phone number]</span>
        <a v-if="site?.email" class="topbar__wide" :href="`mailto:${site.email}`">{{ site.email }}</a>
        <span v-else class="topbar__wide">[Email address]</span>
        <span>{{ hours }}</span>
      </p>
    </div>
  </div>
</template>

<style scoped>
.topbar {
  background: var(--navy);
  color: var(--on-navy);
  font-size: 13px;
  font-weight: 600;
}
.topbar__inner {
  display: flex;
  flex-wrap: wrap;
  justify-content: space-between;
  gap: 8px 24px;
  padding-top: 10px;
  padding-bottom: 10px;
}
.topbar__right {
  display: flex;
  flex-wrap: wrap;
  gap: 24px;
}
.topbar a {
  color: var(--on-navy);
  text-decoration: none;
}
.topbar a:hover {
  color: #fff;
  text-decoration: underline;
}
@media (max-width: 760px) {
  .topbar {
    font-size: 12px;
  }
  .topbar__inner {
    flex-wrap: nowrap;
    gap: 12px;
    padding-top: 8px;
    padding-bottom: 8px;
  }
  .topbar__wide {
    display: none;
  }
}
</style>
