const TOPICS = ['Getting support', 'Volunteering', 'Partnership', 'Something else']

export default defineEventHandler(async (event) => {
  const form = await readForm(event)
  if (!form) return { ok: true }
  const topic = form.get('topic', 50)
  const data = {
    topic: TOPICS.includes(topic) ? topic : 'Something else',
    name: form.get('name', 200),
    contact: form.get('contact', 200),
    message: form.get('message', 5000),
  }
  requireFields({ name: data.name, 'email or phone': data.contact, message: data.message })
  await cmsCreate('contact-messages', data)
  return { ok: true }
})
