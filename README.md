<p align="center">
  <img src="https://nuxt-reviews.netlify.app/logo.png" alt="nuxt-reviews" width="400" />
</p>

<h1 align="center">nuxt-reviews</h1>

<p align="center">
  Fetch, normalize and aggregate reviews from Google Places, Trustpilot, Booking.com and more with a single composable.
  <br>Typed, cached, moderated — with Schema.org JSON-LD built in.
</p>

<p align="center">
  <img src="https://cdn.simpleicons.org/google" alt="Google" height="22" />&nbsp;&nbsp;
  <img src="https://cdn.simpleicons.org/trustpilot" alt="Trustpilot" height="22" />&nbsp;&nbsp;
  <img src="https://cdn.simpleicons.org/bookingdotcom" alt="Booking.com" height="22" />&nbsp;&nbsp;
  <img src="https://serpapi.com/favicon.ico" alt="SerpAPI" height="22" />&nbsp;&nbsp;
  <img src="https://signalshelf.dev/favicon.svg" alt="SignalShelf" height="22" />
</p>

<p align="center">
  <a href="https://npmjs.com/package/nuxt-reviews"><img src="https://img.shields.io/npm/v/nuxt-reviews/latest.svg?style=flat&colorA=020420&colorB=00DC82" alt="npm version" /></a>
  <a href="https://npm.chart.dev/nuxt-reviews"><img src="https://img.shields.io/npm/dm/nuxt-reviews.svg?style=flat&colorA=020420&colorB=00DC82" alt="npm downloads" /></a>
  <a href="https://npmjs.com/package/nuxt-reviews"><img src="https://img.shields.io/npm/l/nuxt-reviews.svg?style=flat&colorA=020420&colorB=00DC82" alt="License" /></a>
  <a href="https://nuxt.com"><img src="https://img.shields.io/badge/Nuxt-020420?logo=nuxt" alt="Nuxt" /></a>
</p>

<p align="center"><b>English</b> · <a href="README.tr.md">Türkçe</a> · <a href="README.de.md">Deutsch</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <a href="/CHANGELOG.md">✨  Release Notes</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app">📖  Online Documentation</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app/playground">🟢  Online Playground</a>
</p>

<p align="center">
  <b>Contents:</b> <a href="#features">Features</a> · <a href="#try-it-without-an-api-key">Try it without a key</a> · <a href="#quick-setup">Quick Setup</a> · <a href="#how-it-works">How It Works</a> · <a href="#content-moderation">Content Moderation</a> · <a href="#component-kit">Component Kit</a> · <a href="#schemaorg-json-ld">Schema.org JSON-LD</a> · <a href="#providers">Providers</a> · <a href="#environment-variables">Environment Variables</a> · <a href="#contribution">Contribution</a>
</p>

## Features

- 🔌  **Multi-provider** — Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf, Booking.com *(beta)*
- 🎭  **Mock provider** — Fake multilingual reviews for development (no API keys needed)
- 🔄  **Normalized data** — All reviews mapped to a single Schema.org-based interface
- 📊  **Aggregate ratings** — Automatic average, total, and star distribution
- 🛡️  **Content moderation** — Toxicity filtering via OpenAI
- ⚡  **Server-side caching** — Built-in Nitro cached handlers
- 🧩  **Auto-imported** — `useReviews()` and `useReviewSchema()` composables work out of the box
- 🎨  **Component kit** — `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>`, `<ReviewSummary>` ready to use
- 🔍  **Schema.org JSON-LD** — Auto-inject structured data for Google rich snippets
- 🎯  **Type-safe** — Full TypeScript support with provider-specific configs

## Try It Without an API Key

The built-in mock provider needs no credentials — handy for a first look:

```ts
// nuxt.config.ts
export default defineNuxtConfig({
  modules: ['nuxt-reviews'],
  reviews: { providers: { mock: {} } },
})
```

```vue
<script setup>
const { reviews, aggregate } = useReviews({ provider: 'mock' })
</script>

<template>
  <ReviewSummary v-if="aggregate" :aggregate="aggregate" />
  <ReviewList :reviews="reviews" />
</template>
```

See it running live in the [docs](https://nuxt-reviews.netlify.app/guide/components) and the [playground](https://nuxt-reviews.netlify.app/playground).

## Quick Setup

Install the module to your Nuxt application with one command:

```bash
npx nuxi module add nuxt-reviews
```

Add to `nuxt.config.ts`:

```ts
export default defineNuxtConfig({
  modules: ['nuxt-reviews'],

  reviews: {
    providers: {
      google: {
        apiKey: process.env.GOOGLE_API_KEY,
        placeId: 'ChIJ...',
      },
      trustpilot: {
        apiKey: process.env.TRUSTPILOT_API_KEY,
        businessUnitId: '...',
      },
      // Optional paid providers
      serpapi: {
        apiKey: process.env.SERPAPI_API_KEY,
        placeId: 'ChIJ...',
      },
      outscraper: {
        apiKey: process.env.OUTSCRAPER_API_KEY,
        placeId: 'ChIJ...',
      },
      // SignalShelf — Google Maps, Trustpilot, Google Play & App Store with one key
      signalshelf: {
        apiKey: process.env.SIGNALSHELF_API_KEY,
        sources: {
          googleMaps: { placeId: 'ChIJ...' },
          trustpilot: { domain: 'www.example.com' },
        },
      },
      // Booking.com (beta) — requires Connectivity Partner credentials
      bookingcom: {
        clientId: process.env.BOOKINGCOM_CLIENT_ID,
        clientSecret: process.env.BOOKINGCOM_CLIENT_SECRET,
        propertyId: '1234567890',
      },
    },
    cache: true,        // default: true
    cacheTTL: 3600,     // default: 1 hour
    maxReviews: 50,     // default: 50
    // languages: ['en', 'tr'], // optional: restrict ?language to these (default: any)
    rateLimit: 60,      // provider fetches per minute, false to disable

    // Content moderation (optional)
    moderation: {
      enabled: true,
      provider: 'openai',
      apiKey: process.env.OPENAI_API_KEY,
      toxicityThreshold: 0.7,    // 0.0 - 1.0 (default: 0.7)
      action: 'filter',          // 'filter' or 'flag'
    },
  },
})
```

## How It Works

The module provides **two modes** of fetching reviews:

| Mode | Endpoint | Composable | Description |
|---|---|---|---|
| **All (aggregated)** | `GET /api/_reviews` | `useReviews()` | Fetches from all configured providers **in parallel**, merges into a single list sorted by date |
| **Single provider** | `GET /api/_reviews/google` | `useReviews({ provider: 'google' })` | Fetches from only the specified provider |

### Aggregated Mode (All Providers)

All configured providers are called **simultaneously** via `Promise.allSettled`. If one provider fails (e.g. expired API key), the others still return successfully — failed providers appear in the `errors` array.

```vue
<script setup>
const { reviews, aggregate, sources, pending, error } = useReviews()
// or explicitly:
const { reviews } = useReviews({ provider: 'all' })
</script>
```

```
GET /api/_reviews
GET /api/_reviews?limit=20&language=tr
```

Example JSON responses: [REST API docs](https://nuxt-reviews.netlify.app/guide/rest-api) · types: [Types reference](https://nuxt-reviews.netlify.app/api/types).

### Single Provider Mode

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews({ provider: 'trustpilot' })
</script>
```

```
GET /api/_reviews/trustpilot
GET /api/_reviews/google?language=en&limit=5
```

### Error Handling (Partial Failure)

In aggregated mode a failing provider does not break the request: the others still return and the failure is listed in the `errors` array of the response ([example](https://nuxt-reviews.netlify.app/guide/rest-api#partial-failure)).

### Composable Options

```vue
<script setup>
// All providers, default options
const { reviews, aggregate, sources, pending, error, refresh } = useReviews()

// Single provider
const { reviews: googleOnly } = useReviews({ provider: 'google' })

// With filters
const { reviews: filtered } = useReviews({
  provider: 'trustpilot',
  limit: 10,
  language: 'tr',
  sort: 'createdat.desc',
})

// Pagination (single-provider only)
const { reviews, nextPageToken, totalAvailable } = useReviews({ provider: 'serpapi', limit: 10 })
// Pass nextPageToken.value to fetch the next page:
// useReviews({ provider: 'serpapi', limit: 10, pageToken: nextPageToken.value })

// Lazy load (don't fetch immediately)
const { reviews: lazy, refresh: loadReviews } = useReviews({
  provider: 'all',
  immediate: false,
})
// Call loadReviews() when needed (e.g. button click, intersection observer)
</script>
```

### Direct API Access

```
GET /api/_reviews              → All providers (aggregated, parallel fetch)
GET /api/_reviews/google       → Google Places only
GET /api/_reviews/trustpilot   → Trustpilot only
GET /api/_reviews/serpapi      → SerpAPI only
GET /api/_reviews/outscraper   → Outscraper only
GET /api/_reviews/signalshelf  → SignalShelf only (all configured sources)
GET /api/_reviews/insights     → SignalShelf review insights (trend, aspects, highlights)
GET /api/_reviews/bookingcom   → Booking.com only (beta)

Query params:
  ?limit=20          → max reviews per provider
  &language=tr       → filter by language
  &sort=newest       → sort order (provider-specific)
  &pageToken=abc     → pagination (single provider only)
```

## Content Moderation

Server-side toxicity filtering (OpenAI Moderation) runs on every review before it reaches your frontend. Aggregate ratings are computed from the final, filtered list.

### Configuration

```ts
// nuxt.config.ts
reviews: {
  moderation: {
    enabled: true,
    provider: 'openai',
    apiKey: process.env.OPENAI_API_KEY,
    toxicityThreshold: 0.7,        // 0.0 - 1.0 (default: 0.7)
    action: 'filter',              // 'filter' or 'flag' (default: 'filter')
  },
}
```

| Action | Behavior |
|---|---|
| `filter` | Toxic reviews are **removed** from the response (public sites) |
| `flag` | All reviews are returned; toxic ones get a `moderation` field (admin dashboards) |

A `toxicityThreshold` of `0.7` is recommended; `0.5` is aggressive, `0.9` only catches extreme cases. `process.env.OPENAI_API_KEY` above is read at **build time**; to set or replace the key at **runtime**, use `NUXT_REVIEWS_MODERATION_API_KEY`, which takes precedence. Full guide and flagged-review examples: [Content Moderation docs](https://nuxt-reviews.netlify.app/guide/moderation).

Perspective API support was removed: Google [shut the service down](https://perspectiveapi.com/) after December 31, 2026.

## Component Kit

Four zero-dependency components are auto-registered: `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>` and `<ReviewSummary>`.

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews()
</script>

<template>
  <ReviewSummary :aggregate="aggregate" title="Guest Reviews" />
  <ReviewList :reviews="reviews" :loading="pending" :columns="2" show-provider />
</template>
```

Props, slots and live examples: [Component Kit docs](https://nuxt-reviews.netlify.app/guide/components).

## Schema.org JSON-LD

`useReviewSchema` injects structured data automatically for Google rich snippets (star ratings in search results):

```vue
<script setup>
const { reviews, aggregate } = useReviews()

useReviewSchema(reviews, aggregate, {
  name: 'Grand Hotel Istanbul',
  description: 'Luxury hotel in the heart of Istanbul',
  url: 'https://example.com/hotel',
  image: 'https://example.com/hotel.jpg',
  type: 'Hotel',  // defaults to 'LocalBusiness'
})
</script>
```

Generates a `<script type="application/ld+json">` block with `AggregateRating` and up to 20 individual `Review` entries — the minimum Google needs to show stars in search results.

## Providers

| | Provider | Free | Pagination | Notes |
|---|---|---|---|---|
| 🎭 | **Mock** | Yes | No | 12 multilingual reviews, no API key needed |
| <img src="https://cdn.simpleicons.org/google" alt="" height="18" /> | **Google Places** | $200/mo credit | No (5 max) | Official API, limited reviews |
| <img src="https://cdn.simpleicons.org/trustpilot" alt="" height="18" /> | **Trustpilot** | Yes | Yes | Best free option with full pagination |
| <img src="https://serpapi.com/favicon.ico" alt="" height="18" /> | **SerpAPI** | No (~$50/mo) | Yes | Google reviews without the 5-review limit |
| 🔎 | **Outscraper** | Free tier | Yes | Pay-per-use, good for bulk |
| <img src="https://signalshelf.dev/favicon.svg" alt="" height="18" /> | **[SignalShelf](https://signalshelf.dev/platforms/google-maps)** | 1,000 free credits | Yes | One key for Google Maps, Trustpilot, Google Play & App Store, plus a Tripadvisor summary and review insights; billed per request |
| <img src="https://cdn.simpleicons.org/bookingdotcom" alt="" height="18" /> | **Booking.com** *(beta)* | Partner only | Yes | Requires Connectivity Partner credentials |

### Featured provider: SignalShelf

<a href="https://signalshelf.dev/platforms/google-maps">
  <img src="https://signalshelf.dev/social-card.png" alt="SignalShelf — Google Maps places and reviews, plus 30+ other platforms, under one API key" width="480" />
</a>

[**SignalShelf**](https://signalshelf.dev/platforms/google-maps) — Google Maps places and reviews, plus 30+ other platforms, under one API key. Pay as you go.

## Environment Variables

API keys are injected via runtime config and support `NUXT_` prefix override:

```env
NUXT_REVIEWS_PROVIDERS_GOOGLE_API_KEY=...
NUXT_REVIEWS_PROVIDERS_TRUSTPILOT_API_KEY=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_ID=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_SECRET=...
```

## Contribution

<details>
  <summary>Local development</summary>

  ```bash
  # Install dependencies
  pnpm install

  # Generate type stubs
  pnpm run dev:prepare

  # Develop with the playground
  pnpm run dev

  # Build the playground
  pnpm run dev:build

  # Run ESLint
  pnpm run lint

  # Run Vitest
  pnpm run test
  pnpm run test:watch

  # Release new version
  pnpm run release
  ```

</details>

## License

[MIT](./LICENSE) - [Eralp Ozcan](https://github.com/eralpozcan)

<!-- Badges -->
[npm-version-src]: https://img.shields.io/npm/v/nuxt-reviews/latest.svg?style=flat&colorA=020420&colorB=00DC82
[npm-version-href]: https://npmjs.com/package/nuxt-reviews

[npm-downloads-src]: https://img.shields.io/npm/dm/nuxt-reviews.svg?style=flat&colorA=020420&colorB=00DC82
[npm-downloads-href]: https://npm.chart.dev/nuxt-reviews

[license-src]: https://img.shields.io/npm/l/nuxt-reviews.svg?style=flat&colorA=020420&colorB=00DC82
[license-href]: https://npmjs.com/package/nuxt-reviews

[nuxt-src]: https://img.shields.io/badge/Nuxt-020420?logo=nuxt
[nuxt-href]: https://nuxt.com
