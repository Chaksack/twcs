<script setup lang="ts">
const form = reactive({ name: '', email: '', phone: '', interest: '', website: '' })
const { status, error, submit } = useFormSubmit('/api/forms/volunteer')
</script>

<template>
  <form class="card vform" @submit.prevent="submit({ ...form })">
    <h3 class="h3">Register your interest</h3>
    <p v-if="status === 'sent'" class="form-note form-note--ok" role="status">
      Thank you, {{ form.name.split(' ')[0] }}! Our volunteer coordinator will be in touch soon.
    </p>
    <template v-else>
      <div class="vform__row">
        <label class="field">Your name<input v-model="form.name" type="text" required autocomplete="name" /></label>
        <label class="field">Email<input v-model="form.email" type="email" required autocomplete="email" /></label>
        <label class="field">Phone (optional)<input v-model="form.phone" type="tel" autocomplete="tel" /></label>
      </div>
      <label class="field">
        What would you like to help with?
        <textarea v-model="form.interest" rows="3" />
      </label>
      <label class="honeypot" aria-hidden="true">Website<input v-model="form.website" tabindex="-1" autocomplete="off" /></label>
      <p v-if="status === 'error'" class="form-note form-note--error" role="alert">{{ error }}</p>
      <button type="submit" class="btn btn--teal self-start" :disabled="status === 'sending'">
        {{ status === 'sending' ? 'Sending…' : 'Send — we’ll be in touch' }}
      </button>
    </template>
  </form>
</template>

<style scoped>
.vform {
  position: relative;
  padding: 36px;
  border-radius: 24px;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.vform__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
}
</style>
