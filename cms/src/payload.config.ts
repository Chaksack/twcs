import { postgresAdapter } from '@payloadcms/db-postgres'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { vercelBlobStorage } from '@payloadcms/storage-vercel-blob'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { Users } from './collections/Users'
import { Media } from './collections/Media'
import { Events } from './collections/Events'
import { Programmes } from './collections/Programmes'
import { Posts } from './collections/Posts'
import { BrandAssets, Coverage, PressReleases, Vacancies } from './collections/MediaCentre'
import { TeamMembers } from './collections/TeamMembers'
import { Partners } from './collections/Partners'
import { Reports } from './collections/Reports'
import { ContactMessages, NewsletterSignups, VolunteerApplications } from './collections/Submissions'
import { SiteSettings } from './globals/SiteSettings'
import { HomePage } from './globals/HomePage'
import { AboutPage } from './globals/AboutPage'
import { MediaPage } from './globals/MediaPage'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

const webUrl = process.env.WEB_URL || 'http://localhost:3000'

export default buildConfig({
  // Falls back to the deployment's own URL on Vercel preview builds.
  serverURL:
    process.env.PAYLOAD_PUBLIC_SERVER_URL || (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : ''),
  admin: {
    user: Users.slug,
    meta: { titleSuffix: ' · TWCShub admin' },
    importMap: { baseDir: path.resolve(dirname) },
  },
  cors: [webUrl],
  csrf: [webUrl],
  collections: [
    Programmes,
    Events,
    Posts,
    TeamMembers,
    Vacancies,
    Partners,
    Reports,
    PressReleases,
    Coverage,
    BrandAssets,
    Media,
    VolunteerApplications,
    ContactMessages,
    NewsletterSignups,
    Users,
  ],
  globals: [HomePage, AboutPage, MediaPage, SiteSettings],
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: { outputFile: path.resolve(dirname, 'payload-types.ts') },
  db: postgresAdapter({
    pool: { connectionString: process.env.DATABASE_URL || '' },
    // Production schema changes go through migrations (see README).
    push: process.env.NODE_ENV !== 'production',
  }),
  sharp,
  plugins: [
    vercelBlobStorage({
      enabled: Boolean(process.env.BLOB_READ_WRITE_TOKEN),
      // Keep the plugin's hidden fields even without a token, so the database schema
      // (and migrations generated locally) match production.
      alwaysInsertFields: true,
      collections: { media: { disablePayloadAccessControl: true } },
      token: process.env.BLOB_READ_WRITE_TOKEN,
      clientUploads: true,
    }),
  ],
})
