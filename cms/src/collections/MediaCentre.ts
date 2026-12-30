import type { CollectionConfig } from 'payload'
import { anyone } from '../access'

const pdfOnly = { mimeType: { equals: 'application/pdf' } }

export const PressReleases: CollectionConfig = {
  slug: 'press-releases',
  admin: { useAsTitle: 'title', defaultColumns: ['title', 'date'], group: 'Media centre' },
  access: { read: anyone },
  defaultSort: '-date',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'date', type: 'date', required: true, admin: { date: { pickerAppearance: 'dayOnly' } } },
    { name: 'summary', type: 'textarea', required: true },
    { name: 'url', label: 'Link to the full release (optional)', type: 'text' },
    { name: 'file', label: 'PDF (optional)', type: 'upload', relationTo: 'media', filterOptions: pdfOnly },
  ],
}

export const Coverage: CollectionConfig = {
  slug: 'coverage',
  labels: { singular: 'News coverage', plural: 'News coverage' },
  admin: { useAsTitle: 'headline', defaultColumns: ['outlet', 'headline', 'date'], group: 'Media centre' },
  access: { read: anyone },
  defaultSort: '-date',
  fields: [
    {
      type: 'row',
      fields: [
        { name: 'outlet', type: 'text', required: true, admin: { description: 'e.g. the newspaper or station.' } },
        { name: 'outletType', type: 'text', admin: { description: 'e.g. “Regional newspaper”.' } },
      ],
    },
    { name: 'headline', type: 'text', required: true },
    { name: 'date', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
    { name: 'url', type: 'text' },
  ],
}

export const BrandAssets: CollectionConfig = {
  slug: 'brand-assets',
  labels: { singular: 'Brand or photo download', plural: 'Brand and photo downloads' },
  orderable: true,
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'kind'],
    group: 'Media centre',
    description: '“Brand and photo resources” on the Media centre. Drag to reorder.',
  },
  access: { read: anyone },
  fields: [
    {
      name: 'kind',
      type: 'select',
      required: true,
      defaultValue: 'resource',
      options: [
        { label: 'Brand resource (logo pack, guidelines…)', value: 'resource' },
        { label: 'Photo', value: 'photo' },
      ],
    },
    { name: 'title', type: 'text', required: true },
    { name: 'details', type: 'text', admin: { description: 'e.g. “SVG, PNG · Full colour, navy, white”.' } },
    { name: 'file', type: 'upload', relationTo: 'media', required: true },
  ],
}

export const Vacancies: CollectionConfig = {
  slug: 'vacancies',
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'closingDate'],
    group: 'Content',
    description: '“Current vacancies” on the Our team page.',
  },
  access: { read: anyone },
  defaultSort: 'closingDate',
  fields: [
    { name: 'title', type: 'text', required: true },
    { name: 'hours', type: 'text', admin: { description: 'e.g. “Part-time, 22.5 hours”.' } },
    { name: 'summary', type: 'textarea' },
    { name: 'closingDate', type: 'date', admin: { date: { pickerAppearance: 'dayOnly' } } },
    { name: 'url', label: 'Job pack or application link', type: 'text' },
  ],
}
