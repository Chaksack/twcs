import type { CollectionConfig } from 'payload'
import { loggedIn } from '../access'

/**
 * Form submissions from the website. Only logged-in users (or the website's
 * server, using an API key) can create or read them — never the public.
 */
const submissionAccess = {
  create: loggedIn,
  read: loggedIn,
  update: loggedIn,
  delete: loggedIn,
}

const status = {
  name: 'status',
  type: 'select' as const,
  defaultValue: 'new',
  options: [
    { label: 'New', value: 'new' },
    { label: 'In progress', value: 'in-progress' },
    { label: 'Done', value: 'done' },
  ],
  admin: { position: 'sidebar' as const },
}

export const VolunteerApplications: CollectionConfig = {
  slug: 'volunteer-applications',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'status', 'createdAt'],
    group: 'Inbox',
  },
  access: submissionAccess,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' },
    { name: 'interest', type: 'textarea' },
    status,
  ],
}

export const ContactMessages: CollectionConfig = {
  slug: 'contact-messages',
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'topic', 'contact', 'status', 'createdAt'],
    group: 'Inbox',
  },
  access: submissionAccess,
  fields: [
    {
      name: 'topic',
      type: 'select',
      required: true,
      options: ['Getting support', 'Volunteering', 'Partnership', 'Something else'].map((t) => ({ label: t, value: t })),
    },
    { name: 'name', type: 'text', required: true },
    { name: 'contact', type: 'text', required: true, label: 'Email or phone' },
    { name: 'message', type: 'textarea', required: true },
    status,
  ],
}

export const NewsletterSignups: CollectionConfig = {
  slug: 'newsletter-signups',
  admin: {
    useAsTitle: 'email',
    defaultColumns: ['email', 'createdAt'],
    group: 'Inbox',
  },
  access: submissionAccess,
  fields: [{ name: 'email', type: 'email', required: true, unique: true }],
}
