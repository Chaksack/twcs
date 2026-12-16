import type { GlobalConfig } from 'payload'
import { anyone } from '../access'

export const Donations: GlobalConfig = {
  slug: 'donations',
  admin: {
    group: 'Settings',
    description:
      'The donate panel on “Get involved”. Payments happen on your giving page (Stripe Payment Link, JustGiving, etc.), not on this website.',
  },
  access: { read: anyone },
  fields: [
    {
      name: 'amounts',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: 'label', type: 'text', required: true, admin: { description: 'e.g. “£10”.' } },
        { name: 'impact', type: 'text', required: true, admin: { description: 'What this amount pays for.' } },
      ],
    },
    { name: 'monthlyUrl', label: 'Monthly giving page URL', type: 'text' },
    { name: 'oneOffUrl', label: 'One-off giving page URL', type: 'text' },
  ],
}
