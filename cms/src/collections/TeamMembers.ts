import type { CollectionConfig } from 'payload'
import { anyone } from '../access'
import { colourField } from '../fields/colour'

export const TeamMembers: CollectionConfig = {
  slug: 'team-members',
  orderable: true,
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'role', 'group'],
    group: 'Content',
    description: 'Staff and directors on the “Our team” page. Drag to reorder.',
  },
  access: { read: anyone },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'role', type: 'text', required: true },
    {
      name: 'group',
      type: 'select',
      required: true,
      defaultValue: 'staff',
      options: [
        { label: 'Staff team', value: 'staff' },
        { label: 'Board of directors', value: 'board' },
      ],
    },
    { name: 'bio', type: 'textarea' },
    { name: 'photo', type: 'upload', relationTo: 'media' },
    colourField(),
  ],
}
