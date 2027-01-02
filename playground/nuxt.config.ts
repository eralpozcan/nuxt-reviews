import { randomBytes } from 'node:crypto'

// https://nuxt.com/docs/api/configuration/nuxt-config
export default defineNuxtConfig({
  modules: [
    '../src/module',
    '@nuxt/eslint',
    '@nuxt/image',
    '@nuxt/ui',
    '@nuxt/content',
    'nuxt-og-image',
    'nuxt-llms',
    '@nuxtjs/mcp-toolkit',
    '@nuxtjs/sitemap',
    '@nuxtjs/robots',
    'nuxt-security'
  ],

  devtools: {
    enabled: true
  },

  css: ['~/assets/css/main.css'],

  site: {
    url: 'https://nuxt-reviews.netlify.app',
    name: 'nuxt-reviews',
    description: 'Nuxt module for fetching and aggregating reviews from Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf and Booking.com.',
    defaultLocale: 'en'
  },

  content: {
    build: {
      markdown: {
        toc: {
          searchDepth: 1
        }
      }
    },
    experimental: {
      sqliteConnector: 'native'
    }
  },

  runtimeConfig: {
    // nuxt-og-image signs its image URLs with this, so that nobody else can render images on the server.
    // A new secret per build is fine: server and pages are deployed together. Override with NUXT_APP_SECRET.
    appSecret: randomBytes(32).toString('hex')
  },

  experimental: {
    asyncContext: true
  },

  compatibilityDate: '2024-07-11',

  nitro: {
    prerender: {
      routes: [],
      crawlLinks: false
    }
  },

  vite: {
    optimizeDeps: {
      include: [
        '@vueuse/core'
      ]
    }
  },

  eslint: {
    config: {
      stylistic: {
        commaDangle: 'never',
        braceStyle: '1tbs'
      }
    }
  },

  icon: {
    provider: 'iconify'
  },

  llms: {
    domain: 'https://nuxt-reviews.netlify.app',
    title: 'nuxt-reviews',
    description: 'Nuxt module for fetching and aggregating reviews from multiple platforms.',
    full: {
      title: 'nuxt-reviews - Full Documentation',
      description: 'Complete documentation for nuxt-reviews module.'
    },
    sections: [
      {
        title: 'Getting Started',
        contentCollection: 'docs',
        contentFilters: [
          { field: 'path', operator: 'LIKE', value: '/getting-started%' }
        ]
      },
      {
        title: 'Guide',
        contentCollection: 'docs',
        contentFilters: [
          { field: 'path', operator: 'LIKE', value: '/guide%' }
        ]
      },
      {
        title: 'API',
        contentCollection: 'docs',
        contentFilters: [
          { field: 'path', operator: 'LIKE', value: '/api%' }
        ]
      }
    ]
  },

  mcp: {
    name: 'nuxt-reviews'
  },

  reviews: {
    cache: true,
    cacheTTL: 3600,
    maxReviews: 50,
    providers: {
      mock: {},
      google: {
        apiKey: process.env.GOOGLE_API_KEY || '',
        placeId: process.env.GOOGLE_PLACE_ID || ''
      }
    }
  },

  robots: {
    // Explicitly welcome AI/answer-engine crawlers (GEO).
    groups: [
      {
        userAgent: ['GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-SearchBot', 'Claude-User', 'PerplexityBot', 'Perplexity-User', 'Google-Extended', 'Applebot-Extended', 'CCBot'],
        allow: ['/']
      }
    ]
  },

  security: {
    headers: {
      contentSecurityPolicy: {
        'default-src': ['\'self\''],
        'script-src': ['\'self\'', '\'unsafe-inline\'', '\'wasm-unsafe-eval\''],
        'style-src': ['\'self\'', '\'unsafe-inline\''],
        'img-src': ['\'self\'', 'data:', 'https:'],
        'font-src': ['\'self\'', 'data:'],
        'connect-src': ['\'self\'', 'https://api.iconify.design'],
        'frame-ancestors': ['\'none\''],
        'object-src': ['\'none\''],
        'base-uri': ['\'self\'']
      },
      xFrameOptions: 'DENY',
      referrerPolicy: 'strict-origin-when-cross-origin'
    }
  },

  sitemap: {
    urls: [
      '/',
      '/playground',
      '/getting-started',
      '/getting-started/installation',
      '/getting-started/usage',
      '/guide/providers',
      '/guide/composables',
      '/guide/moderation',
      '/guide/components',
      '/guide/rest-api',
      '/api/types'
    ]
  }
})
