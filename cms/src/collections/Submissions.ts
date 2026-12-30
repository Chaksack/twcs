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
    defaultColumns: ['name', 'email', 'programmes', 'availability', 'status', 'createdAt'],
    group: 'Inbox',
  },
  access: submissionAccess,
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'email', type: 'email', required: true },
    { name: 'phone', type: 'text' },
    { name: 'postcode', type: 'text' },
    {
      name: 'programmes',
      type: 'relationship',
      relationTo: 'programmes',
      hasMany: true,
      label: 'Would like to help with',
    },
    { name: 'anyRole', type: 'checkbox', label: 'Happy to help wherever needed', defaultValue: false },
    {
      name: 'availability',
      type: 'select',
      hasMany: true,
      label: 'Usually available',
      // Keep in step with VOLUNTEER_AVAILABILITY in web/shared/utils/volunteer.ts.
      options: [
        { label: 'Weekday daytimes', value: 'weekday-daytimes' },
        { label: 'Weekday evenings', value: 'weekday-evenings' },
        { label: 'Weekends', value: 'weekends' },
      ],
    },
    { name: 'interest', type: 'textarea', label: 'Anything they’d like us to know' },
    {
      name: 'consent',
      type: 'checkbox',
      label: 'Agreed to be kept on file and contacted about volunteering',
      defaultValue: false,
      admin: {
        readOnly: true,
        description: 'Ticked by the person on the website form, at the time shown in “Created at”.',
      },
    },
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
