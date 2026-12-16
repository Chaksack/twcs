import type { CollectionConfig } from 'payload'

export const Users: CollectionConfig = {
  slug: 'users',
  admin: {
    useAsTitle: 'email',
    group: 'Admin',
  },
  // API keys let the website's server send form submissions without a password.
  auth: { useAPIKey: true },
  fields: [{ name: 'name', type: 'text' }],
}
