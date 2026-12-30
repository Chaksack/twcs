// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  compatibilityDate: '2025-07-15',
  devtools: { enabled: true },

  css: ['~/assets/css/main.css'],

  app: {
    head: {
      htmlAttrs: { lang: 'en-GB' },
      title: 'TWCShub — Together We Can Support',
      meta: [
        { name: 'viewport', content: 'width=device-width, initial-scale=1' },
        { name: 'theme-color', content: '#1B2A41' },
      ],
      link: [
        { rel: 'icon', type: 'image/png', href: '/favicon.png' },
        { rel: 'apple-touch-icon', href: '/apple-touch-icon.png' },
        { rel: 'preconnect', href: 'https://fonts.googleapis.com' },
        { rel: 'preconnect', href: 'https://fonts.gstatic.com', crossorigin: '' },
        {
          rel: 'stylesheet',
          href: 'https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@500;600;700;800&display=swap',
        },
      ],
    },
  },

  runtimeConfig: {
    // Server-only. Override with NUXT_PAYLOAD_URL / NUXT_PAYLOAD_API_KEY.
    payloadUrl: 'http://localhost:3001',
    payloadApiKey: '',
    // Seconds to cache CMS responses (NUXT_CMS_CACHE_SECONDS).
    cmsCacheSeconds: 60,
    public: {
      siteUrl: 'http://localhost:3000',
    },
  },

  routeRules: {
    // Old addresses from the previous site.
    '/get-involved': { redirect: { to: '/#volunteer', statusCode: 301 } },
    '/contact': { redirect: { to: '/#contact', statusCode: 301 } },
    // Pages are rendered on Vercel and refreshed in the background, so
    // edits in the CMS appear within a few minutes without a redeploy.
    '/': { isr: 300 },
    '/about': { isr: 300 },
    '/events': { isr: 300 },
    '/team': { isr: 300 },
    '/blog': { isr: 300 },
    '/blog/**': { isr: 300 },
    '/media': { isr: 300 },
  },
})
