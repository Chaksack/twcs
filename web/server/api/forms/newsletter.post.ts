export default defineEventHandler(async (event) => {
  const form = await readForm(event)
  if (!form) return { ok: true }
  const email = form.get('email', 200).toLowerCase()
  requireEmail(email)
  try {
    await cmsCreate('newsletter-signups', { email })
  } catch (err: any) {
    // Already signed up: treat as success rather than revealing who is on the list.
    if (err?.statusCode !== 400) throw err
  }
  return { ok: true }
})
