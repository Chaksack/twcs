<script setup lang="ts">
const props = defineProps<{ donations: GetInvolvedData['donations'] }>()

const freq = ref<'monthly' | 'once'>('monthly')
const amt = ref(Math.min(1, Math.max(0, props.donations.amounts.length - 1)))
const amount = computed(() => props.donations.amounts[amt.value])
const cta = computed(() =>
  amount.value ? `Give ${amount.value.label} ${freq.value === 'monthly' ? 'a month' : 'today'}` : 'Donate',
)
const href = computed(
  () => (freq.value === 'monthly' ? props.donations.monthlyUrl : props.donations.oneOffUrl) || '/contact?topic=Something%20else',
)
const external = computed(() => href.value.startsWith('http'))
</script>

<template>
  <div class="donate">
    <div role="group" aria-label="How often" class="donate__freq">
      <button type="button" :aria-pressed="freq === 'monthly'" @click="freq = 'monthly'">Monthly</button>
      <button type="button" :aria-pressed="freq === 'once'" @click="freq = 'once'">One-off</button>
    </div>
    <div role="group" aria-label="Amount" class="donate__amounts">
      <button
        v-for="(a, i) in donations.amounts"
        :key="i"
        type="button"
        :aria-pressed="i === amt"
        @click="amt = i"
      >
        {{ a.label }}
      </button>
    </div>
    <p class="donate__impact" aria-live="polite">{{ amount?.impact }}</p>
    <a
      :href="href"
      class="btn btn--amber"
      :target="external ? '_blank' : undefined"
      :rel="external ? 'noopener' : undefined"
    >
      {{ cta }}<span v-if="external" class="sr-only"> (opens our secure giving page)</span>
    </a>
  </div>
</template>

<style scoped>
.donate {
  flex: 1 1 440px;
  padding: 36px;
  border-radius: 24px;
  background: var(--purple);
  color: #fff;
  display: flex;
  flex-direction: column;
  gap: 20px;
}
.donate__freq {
  display: flex;
  padding: 4px;
  border-radius: 999px;
  background: rgba(255, 255, 255, 0.15);
}
.donate__freq button {
  flex: 1;
  height: 48px;
  border-radius: 999px;
  border: 0;
  background: transparent;
  color: #fff;
  font-size: 16px;
  font-weight: 700;
  cursor: pointer;
}
.donate__freq button[aria-pressed='true'] {
  background: #fff;
  color: var(--navy);
}
.donate__amounts {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(90px, 1fr));
  gap: 10px;
}
.donate__amounts button {
  height: 56px;
  border-radius: 14px;
  border: 2px solid rgba(255, 255, 255, 0.6);
  background: transparent;
  color: #fff;
  font-size: 18px;
  font-weight: 800;
  cursor: pointer;
}
.donate__amounts button[aria-pressed='true'] {
  border-color: #fff;
  background: #fff;
  color: var(--navy);
}
.donate__impact {
  font-size: 17px;
  line-height: 1.5;
  font-weight: 600;
  color: #f4e9f7;
}
</style>
