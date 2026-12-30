import type { CollectionConfig } from 'payload'
import { anyone } from '../access'

export const eventCategories = ['Community', 'Skills', 'Family', 'Wellbeing', 'Partner briefing'] as const

export const Events: CollectionConfig = {
  slug: 'events',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'start', 'featured'],
    group: 'Content',
    description: 'One-off events. Past events drop off the website automatically.',
  },
  access: { read: anyone },
  defaultSort: 'start',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'select',
          required: true,
          defaultValue: 'Community',
          options: eventCategories.map((c) => ({ label: c, value: c })),
        },
        {
          name: 'featured',
          type: 'checkbox',
          admin: { description: 'Show in the large “Featured event” panel.' },
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'start',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
        {
          name: 'end',
          type: 'date',
          admin: { date: { pickerAppearance: 'dayAndTime' } },
        },
      ],
    },
    { name: 'venue', type: 'text', admin: { description: 'Leave blank for “at the hub”.' } },
    {
      type: 'row',
      fields: [
        { name: 'cost', type: 'text', admin: { description: 'e.g. “Free” or “£3, under-12s free”. Leave blank for free.' } },
        {
          name: 'registrationUrl',
          label: 'Registration link',
          type: 'text',
          admin: { description: 'Where “Register” goes. Leave blank to offer “Add to calendar” instead.' },
        },
      ],
    },
    { name: 'description', type: 'textarea', required: true },
    { name: 'image', type: 'upload', relationTo: 'media' },
  ],
}
