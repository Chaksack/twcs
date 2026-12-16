import type { GlobalConfig } from 'payload'
import { anyone } from '../access'

export const HomePage: GlobalConfig = {
  slug: 'home-page',
  label: 'Home page',
  admin: { group: 'Pages' },
  access: { read: anyone },
  fields: [
    {
      name: 'slides',
      label: 'Hero slideshow',
      type: 'array',
      minRows: 1,
      maxRows: 6,
      fields: [
        { name: 'eyebrow', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
        { name: 'image', type: 'upload', relationTo: 'media', required: true },
      ],
    },
    {
      name: 'autoplaySeconds',
      type: 'number',
      defaultValue: 6,
      min: 3,
      max: 20,
    },
    {
      name: 'steps',
      label: 'How it works',
      type: 'array',
      maxRows: 4,
      fields: [
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
      ],
    },
    {
      name: 'visitImage',
      label: '“Visit the hub” photo',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
