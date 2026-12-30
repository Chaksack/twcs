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
        { name: 'purpose', label: 'Our mission', type: 'textarea' },
        { name: 'whatWeDo', label: 'Our vision', type: 'textarea' },
        { name: 'promise', type: 'textarea' },
      ],
    },
    {
      name: 'cicText',
      label: '“Who we are” paragraphs',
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
        { name: 'description', type: 'textarea' },
        colourField(),
      ],
    },
    {
      name: 'timeline',
      label: 'Milestones',
      type: 'array',
      fields: [
        { name: 'year', type: 'text', required: true },
        { name: 'title', type: 'text', required: true },
        { name: 'body', type: 'textarea', required: true },
        colourField(),
      ],
    },
    {
      name: 'atAGlance',
      label: 'At a glance',
      type: 'array',
      maxRows: 6,
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'label', type: 'text', required: true },
            { name: 'value', type: 'text', required: true },
          ],
        },
      ],
    },
    {
      name: 'governance',
      type: 'textarea',
      admin: { description: 'The “Governance and accountability” paragraph above the reports.' },
    },
  ],
}
