import type { CollectionConfig } from 'payload'
import { anyone } from '../access'

export const Partners: CollectionConfig = {
  slug: 'partners',
  orderable: true,
  admin: {
    useAsTitle: 'name',
    group: 'Content',
    description: 'Partner logos on the “Get involved” page. Drag to reorder.',
  },
  access: { read: anyone },
  fields: [
    { name: 'name', type: 'text', required: true },
    { name: 'logo', type: 'upload', relationTo: 'media' },
    { name: 'url', type: 'text', admin: { description: 'Optional link to their website.' } },
  ],
}
