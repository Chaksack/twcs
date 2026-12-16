import type { CollectionConfig } from 'payload'
import { anyone } from '../access'
import { colourField } from '../fields/colour'
import { weekdays } from './Sessions'

export const SupportNeeds: CollectionConfig = {
  slug: 'support-needs',
  labels: { singular: 'Support option', plural: 'Support options' },
  orderable: true,
  admin: {
    useAsTitle: 'label',
    defaultColumns: ['label', 'service', 'when'],
    group: 'Content',
    description: 'The “What would help right now?” picker on the home page. Drag to reorder.',
  },
  access: { read: anyone },
  fields: [
    { name: 'label', type: 'text', required: true, admin: { description: 'Button text, e.g. “Feeling lonely”.' } },
    { name: 'service', type: 'text', required: true, admin: { description: 'What we suggest, e.g. “Drop-in and friendship”.' } },
    { name: 'description', type: 'textarea', required: true },
    { name: 'when', type: 'text', required: true, admin: { description: 'e.g. “Drop-in café · every weekday”.' } },
    {
      name: 'day',
      type: 'select',
      options: weekdays,
      required: true,
      defaultValue: 'mon',
      admin: { description: 'Day the “See it in What’s on” button jumps to.' },
    },
    colourField(),
  ],
}
