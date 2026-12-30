export default defineEventHandler(async (event) => {
  const form = await readForm(event)
  if (!form) return { ok: true }

  const name = form.get('name', 200)
  const email = form.get('email', 200)
  const consent = form.bool('consent')
  const errors = validateVolunteer({ name, email, consent })
  const first = Object.values(errors)[0]
  if (first) throw createError({ statusCode: 400, statusMessage: first, data: { errors } })

  const picked = form.list('programmes')
  let programmes: number[] = []
  if (picked.length) {
    const known = await cmsGet<{ docs: { id: number | string }[] }>('/programmes', { limit: 200, depth: 0 })
    programmes = knownIds(picked, known.docs.map((p) => p.id))
  }

  await cmsCreate('volunteer-applications', {
    name,
    email,
    phone: form.get('phone', 50),
    postcode: form.get('postcode', 20),
    programmes,
    anyRole: form.bool('anyRole'),
    availability: form.list('availability').filter(isAvailability),
    interest: form.get('interest', 5000),
    consent: true,
  })
  return { ok: true }
})
