import type { CollectionConfig } from 'payload'
import { anyone } from '../access'

export const Reports: CollectionConfig = {
  slug: 'reports',
  labels: { singular: 'Report or document', plural: 'Reports and documents' },
  orderable: true,
  admin: {
    useAsTitle: 'title',
    group: 'Content',
    description: 'Annual community interest reports and governing documents (About page).',
  },
  access: { read: anyone },
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'report',
      options: [
        { label: 'Annual report', value: 'report' },
        { label: 'Policy or governing document', value: 'policy' },
      ],
    },
    { name: 'title', type: 'text', required: true, admin: { description: 'e.g. “Report 2025”.' } },
    { name: 'file', type: 'upload', relationTo: 'media', required: true, filterOptions: { mimeType: { equals: 'application/pdf' } } },
  ],
}
