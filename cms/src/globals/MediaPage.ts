import type { GlobalConfig } from 'payload'
import { anyone } from '../access'

export const MediaPage: GlobalConfig = {
  slug: 'media-page',
  label: 'Media centre',
  admin: {
    group: 'Pages',
    description: 'Press releases, coverage and downloads are under “Media centre” in the sidebar.',
  },
  access: { read: anyone },
  fields: [
    {
      name: 'boilerplate',
      label: 'About TWCShub (approved description)',
      type: 'textarea',
      admin: { description: 'The paragraph journalists can copy.' },
    },
    {
      name: 'mediaKit',
      label: 'Media kit (ZIP)',
      type: 'upload',
      relationTo: 'media',
    },
  ],
}
