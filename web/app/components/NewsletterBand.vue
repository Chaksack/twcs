<script setup lang="ts">
const email = ref('')
const website = ref('') // honeypot
const { status, error, submit } = useFormSubmit('/api/forms/newsletter')
const onSubmit = () => submit({ email: email.value, website: website.value })
</script>

<template>
  <section class="nl" aria-labelledby="nl-title">
    <div class="container nl__inner">
      <div class="nl__text">
        <h2 id="nl-title" class="nl__title">Get our monthly update</h2>
        <p class="nl__sub">
          New stories, events and opportunities to get involved. One email a month, unsubscribe at any time.
        </p>
      </div>
      <p v-if="status === 'sent'" class="nl__done" role="status">Thank you. You’re signed up for our monthly update.</p>
      <form v-else class="nl__form" @submit.prevent="onSubmit">
        <label class="nl__label">
          Email address
          <input v-model="email" type="email" required autocomplete="email" placeholder="name@example.com" />
        </label>
        <label class="honeypot" aria-hidden="true">Website<input v-model="website" tabindex="-1" autocomplete="off" /></label>
        <button type="submit" class="nl__btn" :disabled="status === 'sending'">
          {{ status === 'sending' ? 'Subscribing…' : 'Subscribe' }}
        </button>
        <p v-if="status === 'error'" class="nl__error" role="alert">{{ error }}</p>
      </form>
    </div>
  </section>
</template>

<style scoped>
.nl {
  background: var(--teal);
  color: #fff;
}
.nl__inner {
  padding-top: 64px;
  padding-bottom: 64px;
  display: flex;
  flex-wrap: wrap;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
}
.nl__text {
  flex: 1 1 480px;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.nl__title {
  color: #fff;
  font-size: 28px;
  line-height: 1.2;
  font-weight: 800;
}
.nl__sub {
  font-size: 16px;
  line-height: 1.65;
  font-weight: 500;
  color: #d7f0ef;
}
.nl__form {
  position: relative;
  flex: 1 1 420px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
  align-items: flex-end;
}
.nl__label {
  flex: 1 1 260px;
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
}
.nl__label input {
  height: 50px;
  padding: 0 14px;
  border-radius: 6px;
  border: 0;
  font: inherit;
  font-size: 16px;
  font-weight: 500;
  color: var(--navy);
}
.nl__label input:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 2px;
}
.nl__btn {
  height: 50px;
  padding: 0 24px;
  border-radius: 6px;
  border: 0;
  background: var(--navy);
  color: #fff;
  font: inherit;
  font-size: 15px;
  font-weight: 700;
  cursor: pointer;
}
.nl__btn:hover {
  background: var(--navy-deep);
}
.nl__btn:focus-visible {
  outline: 3px solid var(--amber);
  outline-offset: 2px;
}
.nl__btn:disabled {
  opacity: 0.7;
  cursor: progress;
}
.nl__error {
  flex-basis: 100%;
  padding: 10px 14px;
  border-radius: 6px;
  background: #fff;
  color: var(--error);
  font-size: 14px;
  font-weight: 600;
}
.nl__done {
  flex: 1 1 420px;
  padding: 16px 18px;
  border-radius: 6px;
  background: #fff;
  color: var(--ok-ink);
  font-size: 16px;
  font-weight: 700;
}

@media (max-width: 760px) {
  .nl__inner {
    padding-top: 44px;
    padding-bottom: 44px;
    flex-direction: column;
    align-items: stretch;
    gap: 16px;
  }
  .nl__text,
  .nl__form,
  .nl__done {
    flex: none;
  }
  .nl__title {
    font-size: 24px;
  }
  .nl__sub {
    font-size: 15px;
    line-height: 1.6;
  }
  .nl__form {
    flex-direction: column;
    align-items: stretch;
  }
  .nl__label {
    flex: none;
  }
  .nl__btn {
    font-size: 16px;
  }
}
</style>
