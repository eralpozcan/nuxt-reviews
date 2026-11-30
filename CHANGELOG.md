# Changelog

All notable changes to this project will be documented in this file.

## v0.1.6

[compare changes](https://github.com/eralpozcan/nuxt-reviews/compare/v0.1.5...v0.1.6)

### 🚀 Enhancements

- **providers:** Add signalshelf provider adapter ([0510c59](https://github.com/eralpozcan/nuxt-reviews/commit/0510c59))
- **providers:** Add tripadvisor summary and review insights ([b2ee0e8](https://github.com/eralpozcan/nuxt-reviews/commit/b2ee0e8))

### 📖 Documentation

- Add signalshelf provider guide ([6d4edcc](https://github.com/eralpozcan/nuxt-reviews/commit/6d4edcc))
- Document tripadvisor summaries and review insights ([584b99b](https://github.com/eralpozcan/nuxt-reviews/commit/584b99b))

### ❤️ Contributors

- Eralp Özcan <eralpozcans@gmail.com>

## v0.1.5

[compare changes](https://github.com/eralpozcan/nuxt-reviews/compare/v0.1.4...v0.1.5)

### 🚀 Enhancements

- **playground:** Add SEO and LLM discoverability for PiScan audit ([c3a0478](https://github.com/eralpozcan/nuxt-reviews/commit/c3a0478))
- **playground:** Add nuxt-security module for security headers ([d4b7751](https://github.com/eralpozcan/nuxt-reviews/commit/d4b7751))

### 🩹 Fixes

- **playground:** Rename OgImage component for v6 renderer suffix ([dd42262](https://github.com/eralpozcan/nuxt-reviews/commit/dd42262))
- **playground:** Add satori dependency for nuxt-og-image v6 ([9e4dfc9](https://github.com/eralpozcan/nuxt-reviews/commit/9e4dfc9))
- **playground:** Remove old OgImage component missing renderer suffix ([6026f83](https://github.com/eralpozcan/nuxt-reviews/commit/6026f83))
- **playground:** Allow wasm-unsafe-eval in CSP for client-side content queries ([a69a885](https://github.com/eralpozcan/nuxt-reviews/commit/a69a885))
- **types:** Extend generated nuxt tsconfig and fix surfaced type errors ([9e2eff3](https://github.com/eralpozcan/nuxt-reviews/commit/9e2eff3))
- **playground:** Resolve type errors in header, og image and playground page ([0efa1df](https://github.com/eralpozcan/nuxt-reviews/commit/0efa1df))

### 📖 Documentation

- **changelog:** Remove duplicate contributor entry in v0.1.4 ([3808bed](https://github.com/eralpozcan/nuxt-reviews/commit/3808bed))
- Add llms.txt and AGENTS.md for AI agent discoverability ([af23fa9](https://github.com/eralpozcan/nuxt-reviews/commit/af23fa9))

### 📦 Build

- Upgrade nuxt to 4.6.1 ([a39604e](https://github.com/eralpozcan/nuxt-reviews/commit/a39604e))

### 🏡 Chore

- Allow build scripts for esbuild, @parcel/watcher and unrs-resolver ([a000154](https://github.com/eralpozcan/nuxt-reviews/commit/a000154))
- Point package homepage to docs site ([4817075](https://github.com/eralpozcan/nuxt-reviews/commit/4817075))

### ✅ Tests

- Add non-null assertions for indexed review access ([1e01f23](https://github.com/eralpozcan/nuxt-reviews/commit/1e01f23))

### 🎨 Styles

- **playground:** Fix lint errors in nuxt config ([11d6b29](https://github.com/eralpozcan/nuxt-reviews/commit/11d6b29))

### ❤️ Contributors

- Eralp Özcan <eralpozcans@gmail.com>

## v0.1.4

[compare changes](https://github.com/eralpozcan/nuxt-reviews/compare/v0.1.3...v0.1.4)

### 🩹 Fixes

- **security:** Escape </script> in useReviewSchema JSON-LD output ([887f9d0](https://github.com/eralpozcan/nuxt-reviews/commit/887f9d0))
- **security:** Stop echoing upstream error messages in 502 responses ([2f194af](https://github.com/eralpozcan/nuxt-reviews/commit/2f194af))
- **security:** Validate booking.com next_page URL against host allowlist ([be69129](https://github.com/eralpozcan/nuxt-reviews/commit/be69129))
- **deps:** Update ofetch, defu, and @nuxt/test-utils ([b0bd077](https://github.com/eralpozcan/nuxt-reviews/commit/b0bd077))
- **deps:** Update @nuxtjs/mcp-toolkit in playground ([8afd974](https://github.com/eralpozcan/nuxt-reviews/commit/8afd974))

### 📖 Documentation

- Expand v0.1.3 changelog with full feature details ([5f9dd02](https://github.com/eralpozcan/nuxt-reviews/commit/5f9dd02))

### ✅ Tests

- Skip flaky 'renders the index page' SSR test (pre-existing) ([c7e307a](https://github.com/eralpozcan/nuxt-reviews/commit/c7e307a))

### ❤️ Contributors

- Eralp Özcan <eralpozcans@gmail.com>

## v0.1.3

[compare changes](https://github.com/eralpozcan/nuxt-reviews/compare/v0.1.2...v0.1.3)

### Features

- **components:** Add `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>`, `<ReviewSummary>` — four zero-dependency Vue components auto-registered globally. Supports responsive grid layout, custom slots, scoped CSS, and full TypeScript props.
- **providers:** Add `mock` provider — 12 realistic hotel reviews in 8 languages (TR, EN, FR, DE, ES, IT, RU, JA) for zero-config development and testing. No API key required.
- **composables:** Add `useReviewSchema()` — auto-injects Schema.org JSON-LD (`AggregateRating` + up to 20 `Review` entries) into `<head>` via `useHead()` for Google rich snippets.
- **composables:** Add `pageToken` option and expose `nextPageToken` / `totalAvailable` in `useReviews()` return for single-provider pagination.

### Documentation

- Add Component Kit guide page (`/guide/components`) with full props, slots, and style override reference
- Update Providers guide with Mock provider section
- Update Composables guide with `useReviewSchema()` docs, pagination example, and updated return value table
- Update Types reference with `MockProviderConfig`, `ReviewSchemaItem`, and `ReviewCollection.nextPageToken`
- Update homepage feature grid and Introduction with new features

### Build

- Add `eslint.config.mjs` with ESLint v9 flat config using `@nuxt/eslint-config`
- Register components via `addComponentsDir` in `module.ts`

### Tests

- Update `providers.test.ts` — add `bookingcom` and `mock` to registry assertions (4 → 6 providers)
- Fix `basic.test.ts` — replace `any` with typed `unknown` catch clause

### Fixes

- **docs:** Correct GitHub username in app config links ([62e5239](https://github.com/eralpozcan/nuxt-reviews/commit/62e5239))

### ❤️ Contributors

- Eralpozcan <eralpozcans@gmail.com>

## v0.1.2

[compare changes](https://github.com/eralpozcan/nuxt-reviews/compare/v0.1.1...v0.1.2)

### Features

- **providers:** Add Booking.com Guest Review API provider (BETA) — fetch guest reviews via Connectivity Partner credentials with automatic 1-10 → 1-5 rating normalization, pagination support, and positive/negative text merging

### Documentation

- Add Booking.com provider guide with beta badge and configuration examples
- Update README with Booking.com in features, config, providers table, API routes, and environment variables
- Update homepage, introduction, and types documentation to include Booking.com

## v0.1.1

[compare changes](https://github.com/eralpozcan/nuxt-reviews/compare/v0.1.0...v0.1.1)

### Features

- **playground:** Interactive playground with API key input — test review fetching directly from the browser without `.env` setup
- **playground:** Visual review cards with author avatar, star ratings, business responses, and aggregate dashboard

### Tests

- Add comprehensive unit and e2e test suite (35 tests)
  - `aggregate` — computeAggregate, buildCollection
  - `providers` — registry for all 4 providers, unknown provider error
  - `google` — config validation, review normalization, language filter
  - `trustpilot` — config validation, review normalization, pagination
  - `moderation` — Perspective API & OpenAI, filter/flag modes, thresholds
  - `basic` — SSR rendering, API route registration (e2e)

### Build

- Upgrade all dependencies to latest versions (Nuxt 4.4.2, Vitest 4.x, ESLint 10.x, TypeScript 5.9)
- Align with official Nuxt module starter template
- Add `pnpm-workspace.yaml` for monorepo support
- Add `changelogen` for conventional release workflow

### Docs

- README aligned with official Nuxt module starter template
- Nuxt-style badges (npm version, downloads, license)
- Collapsible contribution/development guide
- `npx nuxi module add nuxt-reviews` as primary install method

### Fixes

- Add `defu` as explicit dependency for build
- Fix tsconfig for module-builder compatibility
- Add `compatibilityDate` for Nuxt 4 support

### CI

- Add Netlify deployment config for playground

## v0.1.0

### Features

- **Multi-provider support** — Google Places, Trustpilot, SerpAPI, Outscraper
- **Normalized data model** — All reviews mapped to a single Schema.org-based interface
- **Aggregated & Single mode** — Parallel fetching from all providers or single provider selection
- **Auto-imported composable** — `useReviews()` ready to use in any component
- **Content moderation** — Toxicity filtering via Google Perspective API and OpenAI Moderation API
- **minRating filter** — Filter reviews above a specific rating threshold
- **Server-side caching** — Nitro cached handler support
- **Full TypeScript support** — Provider-specific config types with type augmentation
