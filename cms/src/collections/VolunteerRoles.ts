import type { CollectionConfig } from 'payload'
import { anyone } from '../access'
import { colourField } from '../fields/colour'

export const VolunteerRoles: CollectionConfig = {
  slug: 'volunteer-roles',
  orderable: true,
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    description: 'Volunteer roles on the “Get involved” page. Drag to reorder.',
  },
  access: { read: anyone },
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'description', type: 'textarea', required: true },
    { name: 'commitment', type: 'text', admin: { description: 'e.g. “2 hours a week” or “Flexible”.' } },
    colourField(),
  ],
}
