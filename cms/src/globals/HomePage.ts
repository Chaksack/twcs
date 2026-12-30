import type { GlobalConfig } from 'payload'
import { anyone } from '../access'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page',
  admin: { group: 'Pages' },
  access: { read: anyone },
  fields: [
    {
      type: 'collapsible',
      label: 'Hero',
      fields: [
        { name: 'heroEyebrow', type: 'text', required: true },
        { name: 'heroTitle', type: 'text', required: true },
        { name: 'heroBody', type: 'textarea', required: true },
        { name: 'heroImage', type: 'upload', relationTo: 'media' },
      ],
    },
    {
      type: 'collapsible',
      label: 'Our approach',
      fields: [
        { name: 'approachImage', type: 'upload', relationTo: 'media' },
        {
          name: 'approach',
          type: 'array',
          maxRows: 4,
          fields: [
            { name: 'title', type: 'text', required: true },
            { name: 'body', type: 'textarea', required: true },
          ],
        },
      ],
    },
    {
      name: 'quote',
      label: 'Community voice',
      type: 'group',
      fields: [
        { name: 'text', type: 'textarea' },
        {
          type: 'row',
          fields: [
            { name: 'name', type: 'text' },
            { name: 'role', type: 'text', admin: { description: 'e.g. “Hub member since 2024”.' } },
          ],
        },
      ],
    },
    {
      name: 'volunteerBenefits',
      label: 'Why volunteer (list beside the form)',
      type: 'array',
      maxRows: 6,
      fields: [{ name: 'text', type: 'text', required: true }],
    },
  ],
}
