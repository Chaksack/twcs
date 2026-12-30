import type { CollectionConfig } from 'payload'
import { anyone } from '../access'
import { colourField } from '../fields/colour'

export const Programmes: CollectionConfig = {
  slug: 'programmes',
  orderable: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'schedule'],
    group: 'Content',
    description: '“Six areas of support” on the home page, the footer and the volunteer form. Drag to reorder.',
  },
  access: { read: anyone },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    {
      name: 'schedule',
      type: 'text',
      admin: { description: 'When it runs, e.g. “Mon and Wed, 10:00–13:00” or “See the events calendar”.' },
    },
    colourField(),
  ],
}
