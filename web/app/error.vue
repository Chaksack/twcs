<script setup lang="ts">
import type { NuxtError } from '#app'
const props = defineProps<{ error: NuxtError }>()
const notFound = computed(() => props.error.statusCode === 404)
useSeoMeta({ title: notFound.value ? 'Page not found' : 'Something went wrong' })
</script>

<template>
  <NuxtLayout>
    <section class="container section stack" style="gap: 20px; min-height: 50vh">
      <p class="eyebrow">{{ error.statusCode }}</p>
      <h1 class="display">{{ notFound ? 'We can’t find that page.' : 'Something went wrong.' }}</h1>
      <p class="lead-lg" style="max-width: 40rem">
        {{ notFound ? 'It may have moved. Try the home page, or get in touch and we’ll help.' : 'Please try again in a moment, or call us.' }}
      </p>
      <div class="chips" style="gap: 12px">
        <button type="button" class="btn btn--navy" @click="clearError({ redirect: '/' })">Go to the home page</button>
        <NuxtLink to="/contact" class="btn btn--white" @click="clearError()">Contact us</NuxtLink>
      </div>
    </section>
  </NuxtLayout>
</template>
