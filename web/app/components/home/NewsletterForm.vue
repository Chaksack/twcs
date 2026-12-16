<script setup lang="ts">
const email = ref('')
const website = ref('') // honeypot
const { status, error, submit } = useFormSubmit('/api/forms/newsletter')
const onSubmit = () => submit({ email: email.value, website: website.value })
</script>

<template>
  <section class="container" style="padding-top: 72px; padding-bottom: 72px">
    <form class="news" @submit.prevent="onSubmit">
      <div class="news__text">
        <h2 class="news__title">Hear what’s happening at the hub</h2>
        <p class="news__sub">One friendly email a month. No spam, unsubscribe any time.</p>
      </div>
      <p v-if="status === 'sent'" class="form-note form-note--ok news__fields" role="status">
        Thank you! You’re on the list.
      </p>
      <div v-else class="news__fields">
        <label class="field news__label">
          Email address
          <input v-model="email" type="email" required autocomplete="email" placeholder="you@example.com" />
        </label>
        <label class="honeypot" aria-hidden="true">Website<input v-model="website" tabindex="-1" autocomplete="off" /></label>
        <button type="submit" class="btn btn--navy" :disabled="status === 'sending'">
          {{ status === 'sending' ? 'Signing up…' : 'Sign up' }}
        </button>
        <p v-if="status === 'error'" class="form-note form-note--error" role="alert" style="flex-basis: 100%">{{ error }}</p>
      </div>
    </form>
  </section>
</template>

<style scoped>
.news {
  position: relative;
  padding: 40px;
  border-radius: 24px;
  background: var(--amber);
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  justify-content: space-between;
  gap: 24px;
}
.news__text {
  flex: 1 1 360px;
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.news__title {
  font-size: 30px;
  line-height: 1.15;
  font-weight: 800;
}
.news__sub {
  font-size: 17px;
  line-height: 1.55;
}
.news__fields {
  flex: 1 1 360px;
  display: flex;
  flex-wrap: wrap;
  align-items: flex-end;
  gap: 12px;
}
.news__label {
  flex: 1 1 220px;
}
.news__label input {
  border-radius: 999px;
  border-color: var(--navy);
  padding: 0 18px;
}
</style>
