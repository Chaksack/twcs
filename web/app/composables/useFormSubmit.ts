/** Posts a form to one of the website's /api/forms routes and tracks its state. */
export function useFormSubmit(endpoint: string) {
  const status = ref<'idle' | 'sending' | 'sent' | 'error'>('idle')
  const error = ref('')

  async function submit(body: Record<string, unknown>) {
    status.value = 'sending'
    error.value = ''
    try {
      await $fetch(endpoint, { method: 'POST', body })
      status.value = 'sent'
    } catch (e: any) {
      status.value = 'error'
      error.value = e?.data?.statusMessage || e?.statusMessage || 'Something went wrong. Please try again, or call us.'
    }
  }

  function reset() {
    status.value = 'idle'
    error.value = ''
  }

  return { status, error, submit, reset }
}
