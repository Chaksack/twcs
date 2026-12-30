import type { Access, Block, CollectionConfig } from 'payload'
import { BlocksFeature, lexicalEditor } from '@payloadcms/richtext-lexical'
import { postHtml, withMedia } from '../lib/postHtml'
import { slugify } from '../lib/slug'

export const postCategories = ['Community', 'Advice', 'Skills', 'Families', 'Wellbeing', 'Volunteering', 'News'] as const

const PullQuote: Block = {
  slug: 'pullQuote',
  labels: { singular: 'Pull quote', plural: 'Pull quotes' },
  fields: [
    { name: 'quote', type: 'textarea', required: true },
    { name: 'attribution', type: 'text', admin: { description: 'e.g. “Sam, circle member”.' } },
  ],
}

const Stats: Block = {
  slug: 'stats',
  labels: { singular: 'Key figures', plural: 'Key figures' },
  fields: [
    {
      name: 'items',
      type: 'array',
      minRows: 1,
      maxRows: 4,
      fields: [
        { name: 'value', type: 'text', required: true, admin: { description: 'e.g. “120” or “85%”.' } },
        { name: 'label', type: 'text', required: true },
      ],
    },
  ],
}

/**
 * The public sees posts once their publish date has come; editors see all.
 * The website reads with an API key, so a key counts as the public here.
 */
const published: Access = ({ req }) =>
  req.user && (req.user as { _strategy?: string })._strategy !== 'api-key'
    ? true
    : { publishedAt: { less_than_equal: new Date().toISOString() } }

export const Posts: CollectionConfig = {
  slug: 'posts',
  labels: { singular: 'Blog post', plural: 'Blog posts' },
  admin: {
    useAsTitle: 'title',
    defaultColumns: ['title', 'category', 'publishedAt', 'featured'],
    group: 'Content',
    description: 'Stories on the Blog. A post appears on the site from its publish date.',
  },
  access: { read: published },
  defaultSort: '-publishedAt',
  fields: [
    { name: 'title', type: 'text', required: true },
    {
      name: 'slug',
      type: 'text',
      unique: true,
      index: true,
      // Not `required`: the admin form would refuse a blank slug before this hook could fill it.
      admin: { position: 'sidebar', description: 'The web address. Filled from the title if left blank.' },
      hooks: {
        beforeValidate: [
          ({ value, data, originalDoc }) =>
            slugify(String(value || data?.title || originalDoc?.title || '')) || `post-${Date.now()}`,
        ],
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'category',
          type: 'select',
          required: true,
          options: postCategories.map((c) => ({ label: c, value: c })),
        },
        {
          name: 'publishedAt',
          type: 'date',
          required: true,
          defaultValue: () => new Date().toISOString(),
          admin: { date: { pickerAppearance: 'dayOnly' } },
        },
      ],
    },
    { name: 'featured', type: 'checkbox', admin: { position: 'sidebar', description: 'Show as the Blog’s featured story.' } },
    { name: 'excerpt', type: 'textarea', required: true, admin: { description: 'One or two sentences under the title.' } },
    {
      type: 'row',
      fields: [
        { name: 'image', type: 'upload', relationTo: 'media' },
        { name: 'imageCaption', type: 'text' },
      ],
    },
    {
      name: 'body',
      type: 'richText',
      required: true,
      editor: lexicalEditor({
        features: ({ defaultFeatures }) => [...defaultFeatures, BlocksFeature({ blocks: [PullQuote, Stats] })],
      }),
    },
    {
      name: 'bodyHtml',
      type: 'text',
      virtual: true,
      admin: { hidden: true },
      hooks: {
        afterRead: [
          async ({ siblingData, req }) =>
            postHtml(
              await withMedia(siblingData?.body, async (ids) => {
                const { docs } = await req.payload.find({
                  collection: 'media',
                  where: { id: { in: ids } },
                  depth: 0,
                  limit: ids.length,
                  req,
                })
                return docs
              }),
            ),
        ],
      },
    },
    {
      name: 'readMinutes',
      type: 'number',
      min: 1,
      admin: { position: 'sidebar', description: 'Leave blank to work it out from the length.' },
    },
    {
      type: 'collapsible',
      label: 'Author',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'author', type: 'text' },
            { name: 'authorRole', type: 'text' },
          ],
        },
        { name: 'authorBio', type: 'textarea' },
      ],
    },
    {
      name: 'callout',
      type: 'group',
      label: 'Call-out box (optional)',
      admin: { description: 'A highlighted box after the article, e.g. “Join a peer support circle”.' },
      fields: [
        { name: 'title', type: 'text' },
        { name: 'text', type: 'textarea' },
        {
          type: 'row',
          fields: [
            { name: 'linkLabel', type: 'text' },
            { name: 'linkUrl', type: 'text' },
          ],
        },
      ],
    },
  ],
}
