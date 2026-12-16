// Runs before the Vercel build so a missing setting fails fast with a clear message.
const required = {
  DATABASE_URL: 'Add Neon Postgres in the Vercel project’s Storage tab (use the pooled connection string).',
  PAYLOAD_SECRET: 'Add a long random string, e.g. the output of `openssl rand -hex 32`.',
}
const recommended = {
  PAYLOAD_PUBLIC_SERVER_URL: 'The CMS’s public URL, e.g. https://cms-yourteam.vercel.app (falls back to this deployment’s URL).',
  BLOB_READ_WRITE_TOKEN: 'Add a Blob store in the Storage tab, or uploaded photos will not be kept.',
  WEB_URL: 'The website’s public URL (used to allow requests from it).',
}

const missing = Object.entries(required).filter(([k]) => !process.env[k])
for (const [k, hint] of Object.entries(recommended)) {
  if (!process.env[k]) console.warn(`⚠ ${k} is not set. ${hint}`)
}
if (missing.length) {
  console.error('\n✖ Missing environment variables for the CMS build:\n')
  for (const [k, hint] of missing) console.error(`  • ${k}: ${hint}`)
  console.error('\nSet them in Vercel → Project → Settings → Environment Variables, then redeploy.\n')
  process.exit(1)
}
