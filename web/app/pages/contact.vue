<script setup lang="ts">
const { data: site } = await useSite()
const route = useRoute()

useSeoMeta({
  title: 'Visit and contact',
  description: 'Find the TWCS community hub, see our opening hours, or send us a message.',
})

const topics = ['Getting support', 'Volunteering', 'Partnership', 'Something else']
const initialTopic = typeof route.query.topic === 'string' && topics.includes(route.query.topic) ? route.query.topic : topics[0]!
const form = reactive({ topic: initialTopic, name: '', contact: '', message: '', website: '' })
const { status, error, submit } = useFormSubmit('/api/forms/contact')

const tel = computed(() => (site.value?.phone ?? '').replace(/[^\d+]/g, ''))
</script>

<template>
  <div>
    <section class="container stack" style="gap: 20px; padding-top: 72px; padding-bottom: 40px">
      <p class="eyebrow">Visit and contact</p>
      <h1 class="display">Come and say hello.</h1>
      <p class="lead-lg" style="max-width: 42rem">
        You don’t need an appointment for drop-in. If you’d rather talk first, call, email or send us a message below.
      </p>
    </section>

    <section class="container contact">
      <div class="stack" style="flex: 1 1 400px; gap: 24px">
        <img src="/images/bench.jpg" alt="Women sitting together on a bench, chatting outdoors" class="photo" />
        <div v-if="site" class="card stack info">
          <div class="stack" style="gap: 4px">
            <p class="eyebrow" style="font-size: 13px">Address</p>
            <p style="font-size: 17px; line-height: 1.6; font-weight: 600">
              {{ site.streetAddress }}<br />{{ site.townPostcode }}
            </p>
            <a v-if="site.mapUrl" :href="site.mapUrl" target="_blank" rel="noopener" style="font-weight: 700">Get directions</a>
          </div>
          <div class="stack" style="gap: 4px">
            <p class="eyebrow" style="font-size: 13px">Phone</p>
            <a :href="tel ? `tel:${tel}` : undefined" style="font-size: 17px; font-weight: 700">{{ site.phone }}</a>
          </div>
          <div v-if="site.email" class="stack" style="gap: 4px">
            <p class="eyebrow" style="font-size: 13px">Email</p>
            <a :href="`mailto:${site.email}`" style="font-size: 17px; font-weight: 700">{{ site.email }}</a>
          </div>
          <div class="stack" style="gap: 8px">
            <p class="eyebrow" style="font-size: 13px">Opening hours</p>
            <dl class="hours">
              <dt>Monday – Friday</dt>
              <dd>{{ fmtTime(site.weekdayOpen) }} – {{ fmtTime(site.weekdayClose) }}</dd>
              <dt>Saturday</dt>
              <dd>{{ fmtTime(site.saturdayOpen) }} – {{ fmtTime(site.saturdayClose) }}</dd>
              <dt>Sunday</dt>
              <dd>Closed</dd>
            </dl>
            <OpenBadge />
          </div>
          <p v-if="site.accessInfo" class="muted" style="font-size: 15px; line-height: 1.55; white-space: pre-line">
            {{ site.accessInfo }}
          </p>
        </div>
      </div>

      <form class="card stack msg" @submit.prevent="submit({ ...form })">
        <h2 style="font-size: 28px; font-weight: 800">Send us a message</h2>
        <p v-if="status === 'sent'" class="form-note form-note--ok" role="status">
          Thank you — your message has been sent. We usually reply within {{ site?.replyTime }}.
        </p>
        <template v-else>
          <div role="group" aria-label="I’m getting in touch about" class="chips">
            <button
              v-for="t in topics"
              :key="t"
              type="button"
              class="chip chip--teal"
              :aria-pressed="form.topic === t"
              @click="form.topic = t"
            >
              {{ t }}
            </button>
          </div>
          <div class="msg__row">
            <label class="field">Your name<input v-model="form.name" type="text" required autocomplete="name" /></label>
            <label class="field">Email or phone<input v-model="form.contact" type="text" required /></label>
          </div>
          <label class="field">Your message<textarea v-model="form.message" rows="6" required /></label>
          <label class="honeypot" aria-hidden="true">Website<input v-model="form.website" tabindex="-1" autocomplete="off" /></label>
          <p v-if="status === 'error'" class="form-note form-note--error" role="alert">{{ error }}</p>
          <button type="submit" class="btn btn--navy self-start" :disabled="status === 'sending'">
            {{ status === 'sending' ? 'Sending…' : 'Send message' }}
          </button>
        </template>
        <p class="muted" style="font-size: 14px; line-height: 1.55">
          We usually reply within {{ site?.replyTime }}. If you’re in immediate danger, call
          <strong>{{ site?.emergencyNumber }}</strong>.
        </p>
      </form>
    </section>
  </div>
</template>

<style scoped>
.contact {
  padding-top: 24px;
  padding-bottom: 88px;
  display: flex;
  flex-wrap: wrap;
  gap: 32px;
  align-items: flex-start;
}
.info {
  padding: 28px;
  gap: 18px;
}
.hours {
  margin: 0;
  display: grid;
  grid-template-columns: minmax(0, 1fr) auto;
  gap: 6px 24px;
  font-size: 16px;
}
.hours dd {
  margin: 0;
  font-weight: 700;
}
.msg {
  position: relative;
  flex: 1.3 1 460px;
  padding: 36px;
  border-radius: 24px;
  gap: 18px;
}
.msg__row {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: 16px;
}
</style>
