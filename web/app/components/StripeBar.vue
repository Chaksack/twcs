<script setup lang="ts">
withDefaults(defineProps<{ height?: number; width?: string; rounded?: boolean }>(), {
  height: 6,
  width: '100%',
  rounded: false,
})
const colours = ['#0E7C7B', '#F2A541', '#E4572E', '#7B3F8C', '#3F8F4E']
</script>

<template>
  <div
    class="stripe"
    aria-hidden="true"
    :style="{ height: `${height}px`, width, borderRadius: rounded ? `${height / 2}px` : undefined }"
  >
    <span v-for="c in colours" :key="c" :style="{ background: c }" />
  </div>
</template>
