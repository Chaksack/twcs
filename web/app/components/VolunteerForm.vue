<script setup lang="ts">
const props = withDefaults(defineProps<{ programmes?: Programme[] }>(), { programmes: () => [] })
const { data: site } = await useSite()
const replyTime = computed(() => site.value?.replyTime || '[number] working days')

const blank = () => ({
  name: '',
  email: '',
  phone: '',
  postcode: '',
  programmes: [] as string[],
  anyRole: false,
  availability: [] as string[],
  interest: '',
  consent: false,
  website: '', // honeypot
})
const form = reactive(blank())
const errors = ref<VolunteerErrors>({})
const firstName = ref('')
const { status, error, submit, reset } = useFormSubmit('/api/forms/volunteer')

const nameInput = ref<HTMLInputElement>()
const emailInput = ref<HTMLInputElement>()
const consentInput = ref<HTMLInputElement>()
const thanks = ref<HTMLElement>()

// Clear a field's message as soon as it is corrected.
watch(() => form.name, () => delete errors.value.name)
watch(() => form.email, () => delete errors.value.email)
watch(() => form.consent, () => delete errors.value.consent)

async function onSubmit() {
  errors.value = validateVolunteer(form)
  if (errors.value.name) return nameInput.value?.focus()
  if (errors.value.email) return emailInput.value?.focus()
  if (errors.value.consent) return consentInput.value?.focus()
  firstName.value = form.name.trim().split(/\s+/)[0] ?? ''
  await submit({ ...form })
  if (status.value === 'sent') nextTick(() => thanks.value?.focus())
}

function again() {
  Object.assign(form, blank())
  errors.value = {}
  reset()
}
</script>

<template>
  <div v-if="status === 'sent'" ref="thanks" class="vf vf--done" role="status" tabindex="-1">
    <svg role="img" aria-label="Sent" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="#0E7C7B" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">
      <circle cx="12" cy="12" r="10" />
      <path d="M7.5 12.5l3 3 6-6.5" />
    </svg>
    <h3 class="vf__title">Thank you, {{ firstName || 'there' }}.</h3>
    <p class="vf__thanks">
      We’ve received your sign-up. Our volunteer coordinator will be in touch within {{ replyTime }} to arrange a
      friendly chat and your induction.
    </p>
    <button type="button" class="vf__again" @click="again">Sign up someone else</button>
  </div>

  <form v-else class="vf" novalidate aria-labelledby="vf-title" @submit.prevent="onSubmit">
    <div class="vf__head">
      <h3 id="vf-title" class="vf__title">Volunteer sign-up</h3>
      <p class="vf__intro">It takes about two minutes. Fields marked * are required.</p>
    </div>

    <div class="vf__grid">
      <div class="vf__cell">
        <label class="vf__label">
          <span>Full name *</span>
          <input
            ref="nameInput"
            v-model="form.name"
            class="vf__input"
            type="text"
            autocomplete="name"
            aria-required="true"
            :aria-invalid="!!errors.name"
            :aria-describedby="errors.name ? 'vf-name-err' : undefined"
          />
        </label>
        <p v-if="errors.name" id="vf-name-err" class="vf__err">{{ errors.name }}</p>
      </div>
      <div class="vf__cell">
        <label class="vf__label">
          <span>Email address *</span>
          <input
            ref="emailInput"
            v-model="form.email"
            class="vf__input"
            type="email"
            autocomplete="email"
            placeholder="name@example.com"
            aria-required="true"
            :aria-invalid="!!errors.email"
            :aria-describedby="errors.email ? 'vf-email-err' : undefined"
          />
        </label>
        <p v-if="errors.email" id="vf-email-err" class="vf__err">{{ errors.email }}</p>
      </div>
      <label class="vf__label">
        <span>Phone <span class="vf__opt">(optional)</span></span>
        <input v-model="form.phone" class="vf__input" type="tel" autocomplete="tel" />
      </label>
      <label class="vf__label">
        <span>Postcode <span class="vf__opt">(optional)</span></span>
        <input v-model="form.postcode" class="vf__input" type="text" autocomplete="postal-code" />
      </label>
    </div>

    <fieldset class="vf__set">
      <legend>What would you like to help with?</legend>
      <div class="vf__chips">
        <label v-for="p in props.programmes" :key="p.id" class="vf__chip">
          <input v-model="form.programmes" type="checkbox" :value="String(p.id)" />
          <span>{{ p.title }}</span>
        </label>
        <label class="vf__chip">
          <input v-model="form.anyRole" type="checkbox" />
          <span>Wherever I’m needed</span>
        </label>
      </div>
    </fieldset>

    <fieldset class="vf__set">
      <legend>When are you usually available?</legend>
      <div class="vf__chips">
        <label v-for="a in VOLUNTEER_AVAILABILITY" :key="a.value" class="vf__chip">
          <input v-model="form.availability" type="checkbox" :value="a.value" />
          <span>{{ a.label }}</span>
        </label>
      </div>
    </fieldset>

    <label class="vf__label">
      <span>Anything you’d like us to know? <span class="vf__opt">(optional)</span></span>
      <textarea v-model="form.interest" class="vf__input vf__textarea" rows="3" placeholder="Skills, experience or access needs" />
    </label>

    <div class="vf__cell">
      <label class="vf__consent">
        <input
          ref="consentInput"
          v-model="form.consent"
          type="checkbox"
          aria-required="true"
          :aria-invalid="!!errors.consent"
          :aria-describedby="errors.consent ? 'vf-consent-err' : undefined"
        />
        <span>I agree to TWCShub keeping my details and contacting me about volunteering. *</span>
      </label>
      <p v-if="errors.consent" id="vf-consent-err" class="vf__err">{{ errors.consent }}</p>
    </div>

    <label class="honeypot" aria-hidden="true">Website<input v-model="form.website" tabindex="-1" autocomplete="off" /></label>

    <p v-if="status === 'error'" class="vf__err vf__err--box" role="alert">{{ error }}</p>
    <button type="submit" class="vf__submit" :disabled="status === 'sending'">
      {{ status === 'sending' ? 'Sending…' : 'Sign up to volunteer' }}
    </button>
  </form>
</template>

<style scoped>
.vf {
  position: relative;
  padding: 32px;
  border-radius: 10px;
  background: #fff;
  color: var(--navy);
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.vf--done {
  align-items: flex-start;
}
.vf--done:focus {
  outline: none;
}
.vf__head,
.vf__cell {
  display: flex;
  flex-direction: column;
  gap: 6px;
}
.vf__title {
  font-size: 24px;
  line-height: 1.25;
  font-weight: 800;
}
.vf__intro {
  font-size: 14px;
  line-height: 1.5;
  font-weight: 500;
  color: var(--muted);
}
.vf__thanks {
  font-size: 16px;
  line-height: 1.6;
  font-weight: 500;
  color: var(--text);
}
.vf__grid {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px 20px;
}
.vf__label {
  display: flex;
  flex-direction: column;
  gap: 6px;
  font-size: 14px;
  font-weight: 700;
}
.vf__opt {
  font-weight: 500;
  color: var(--muted);
}
.vf__input {
  width: 100%;
  height: 48px;
  padding: 0 14px;
  border-radius: 6px;
  border: 1.5px solid #b8c1ce;
  background: #fff;
  font: inherit;
  font-size: 16px;
  font-weight: 500;
  color: var(--navy);
}
.vf__textarea {
  height: 96px;
  padding: 12px 14px;
  line-height: 1.5;
  resize: vertical;
}
.vf__input:focus-visible {
  border-color: var(--teal);
  outline: 3px solid rgba(14, 124, 123, 0.35);
  outline-offset: 1px;
}
.vf__input[aria-invalid='true'] {
  border-color: var(--error);
}
.vf__err {
  font-size: 14px;
  font-weight: 600;
  color: var(--error);
}
.vf__err--box {
  padding: 10px 14px;
  border-radius: 6px;
  background: #fdecea;
}
.vf__set {
  margin: 0;
  padding: 0;
  border: 0;
  display: flex;
  flex-direction: column;
  gap: 10px;
}
.vf__set legend {
  padding: 0;
  margin-bottom: 10px;
  font-size: 14px;
  font-weight: 700;
}
.vf__chips {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
}
.vf__chip {
  min-height: 44px;
  padding: 0 14px;
  border-radius: 6px;
  border: 1.5px solid #b8c1ce;
  display: flex;
  align-items: center;
  gap: 10px;
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
}
.vf__chip input {
  width: 18px;
  height: 18px;
  margin: 0;
  flex: none;
  accent-color: var(--teal);
}
.vf__chip:has(input:checked) {
  border-color: var(--teal);
  background: var(--teal-tint);
}
.vf__chip:has(input:focus-visible),
.vf__consent:has(input:focus-visible) {
  outline: 3px solid rgba(14, 124, 123, 0.45);
  outline-offset: 2px;
}
.vf__consent {
  display: flex;
  align-items: flex-start;
  gap: 12px;
  font-size: 15px;
  line-height: 1.5;
  font-weight: 500;
  cursor: pointer;
}
.vf__consent input {
  width: 20px;
  height: 20px;
  margin: 2px 0 0;
  flex: none;
  accent-color: var(--teal);
}
.vf__submit,
.vf__again {
  align-self: flex-start;
  min-height: 52px;
  padding: 0 26px;
  border-radius: 6px;
  border: 0;
  background: var(--teal);
  color: #fff;
  font: inherit;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}
.vf__submit:hover {
  background: var(--teal-dark);
}
.vf__submit:disabled {
  opacity: 0.7;
  cursor: progress;
}
.vf__again {
  min-height: 48px;
  padding: 0 20px;
  border: 1.5px solid var(--navy);
  background: #fff;
  color: var(--navy);
  font-size: 15px;
}
.vf__again:hover {
  background: var(--grey);
}

@media (max-width: 760px) {
  .vf {
    padding: 24px 22px;
    gap: 18px;
  }
  .vf__title {
    font-size: 22px;
  }
  .vf__grid {
    grid-template-columns: minmax(0, 1fr);
  }
  .vf__chips {
    display: grid;
    grid-template-columns: minmax(0, 1fr);
  }
  .vf__submit {
    align-self: stretch;
  }
}
</style>
