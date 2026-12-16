<script setup lang="ts">
const props = defineProps<{ member: TeamMember }>()
const initials = computed(() =>
  isPlaceholder(props.member.name)
    ? ''
    : props.member.name
        .split(/\s+/)
        .map((w) => w[0])
        .slice(0, 2)
        .join('')
        .toUpperCase(),
)
</script>

<template>
  <article class="tcard lift">
    <img v-if="member.photo" :src="member.photo.url" :alt="member.photo.alt || member.name" class="tcard__photo" loading="lazy" />
    <div v-else class="tcard__photo tcard__placeholder" aria-hidden="true">
      <span v-if="initials">{{ initials }}</span>
      <img v-else src="/images/logo-mark.png" alt="" width="80" height="90" style="opacity: 0.35" />
    </div>
    <div class="tcard__bar" :style="{ background: colour(member.colour).bg }" />
    <div class="tcard__body">
      <h3 style="font-size: 20px; font-weight: 800">{{ member.name }}</h3>
      <p style="font-size: 15px; font-weight: 700; color: var(--teal)">{{ member.role }}</p>
      <p v-if="member.bio" class="muted" style="margin-top: 4px; font-size: 15px; line-height: 1.55">{{ member.bio }}</p>
    </div>
  </article>
</template>

<style scoped>
.tcard {
  border-radius: 20px;
  background: #fff;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}
.tcard__photo {
  width: 100%;
  aspect-ratio: 1 / 1;
  object-fit: cover;
}
.tcard__placeholder {
  background: #e9e4d9;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 48px;
  font-weight: 800;
  color: var(--muted-2);
}
.tcard__bar {
  height: 6px;
}
.tcard__body {
  padding: 20px 22px 24px;
  display: flex;
  flex-direction: column;
  gap: 6px;
}
</style>
