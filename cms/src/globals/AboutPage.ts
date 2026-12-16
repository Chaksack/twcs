import type { GlobalConfig } from 'payload'
import { anyone } from '../access'
import { colourField } from '../fields/colour'

export const AboutPage: GlobalConfig = {
  slug: 'about-page',
  label: 'About page',
  admin: { group: 'Pages' },
  access: { read: anyone },
  fields: [
    { name: 'intro', type: 'textarea', required: true },
    { name: 'heroImage', type: 'upload', relationTo: 'media' },
    {
      type: 'row',
      fields: [
        { name: 'purpose', type: 'textarea' },
        { name: 'whatWeDo', type: 'textarea' },
        { name: 'promise', type: 'textarea' },
      ],
    },
    {
      name: 'cicText',
      label: '“Why a CIC?” paragraphs',
      type: 'array',
      fields: [{ name: 'paragraph', type: 'textarea', required: true }],
    },
    {
      name: 'values',
      type: 'array',
      admin: { description: 'One per hand in the logo. Also shown on the home page.' },
      fields: [
        { name: 'name', type: 'text', required: true },
        { name: 'short', type: 'text', required: true, admin: { description: 'Short line for the home page.' } },
        { name: 'description', type: 'textarea', required: true },
        colourField(),
      ],
    },
    {
      name: 'timeline',
      label: 'Our story timeline',
      type: 'array',
      fields: [
        { name: 'year', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
        colourField(),
      ],
    },
    { name: 'storyImage', type: 'upload', relationTo: 'media' },
  ],
}
