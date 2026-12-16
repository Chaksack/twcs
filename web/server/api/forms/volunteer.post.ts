export default defineEventHandler(async (event) => {
  const form = await readForm(event)
  if (!form) return { ok: true }
  const data = {
    name: form.get('name', 200),
    email: form.get('email', 200),
    phone: form.get('phone', 50),
    interest: form.get('interest'),
  }
  requireFields({ name: data.name, email: data.email })
  requireEmail(data.email)
  await cmsCreate('volunteer-applications', data)
  return { ok: true }
})
