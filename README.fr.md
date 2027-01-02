<p align="center">
  <img src="https://nuxt-reviews.netlify.app/logo.png" alt="nuxt-reviews" width="400" />
</p>

<h1 align="center">nuxt-reviews</h1>

<p align="center">
  Récupérez, normalisez et agrégez les avis de Google Places, Trustpilot, Booking.com et plus avec un seul composable.
  <br>Typé, mis en cache, modéré — avec Schema.org JSON-LD intégré.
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

<p align="center"><a href="README.md">English</a> · <a href="README.tr.md">Türkçe</a> · <a href="README.de.md">Deutsch</a> · <a href="README.es.md">Español</a> · <b>Français</b></p>

<p align="center">
  <a href="/CHANGELOG.md">✨  Notes de version</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app">📖  Documentation en ligne</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app/playground">🟢  Playground en ligne</a>
</p>

<p align="center">
  <b>Sommaire:</b> <a href="#fonctionnalités">Fonctionnalités</a> · <a href="#essayer-sans-clé-dapi">Essayer sans clé d'API</a> · <a href="#installation-rapide">Installation rapide</a> · <a href="#fonctionnement">Fonctionnement</a> · <a href="#modération-de-contenu">Modération de contenu</a> · <a href="#kit-de-composants">Kit de composants</a> · <a href="#schemaorg-json-ld">Schema.org JSON-LD</a> · <a href="#fournisseurs">Fournisseurs</a> · <a href="#variables-denvironnement">Variables d'environnement</a> · <a href="#contribuer">Contribuer</a>
</p>

## Fonctionnalités

- 🔌  **Multi-fournisseur** — Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf, Booking.com *(bêta)*
- 🎭  **Fournisseur mock** — Faux avis multilingues pour le développement (aucune clé d'API requise)
- 🔄  **Données normalisées** — Tous les avis sont mappés vers une interface unique basée sur Schema.org
- 📊  **Notes agrégées** — Moyenne, total et répartition des étoiles automatiques
- 🛡️  **Modération de contenu** — Filtrage de la toxicité via OpenAI
- ⚡  **Cache côté serveur** — Cached handlers Nitro intégrés
- 🧩  **Auto-importé** — Les composables `useReviews()` et `useReviewSchema()` fonctionnent immédiatement
- 🎨  **Kit de composants** — `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>`, `<ReviewSummary>` prêts à l'emploi
- 🔍  **Schema.org JSON-LD** — Injecte automatiquement les données structurées pour les rich snippets Google
- 🎯  **Typage sûr** — Support TypeScript complet avec configurations par fournisseur

## Essayer sans clé d'API

Le fournisseur mock intégré ne nécessite aucun identifiant — idéal pour un premier aperçu :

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

Voyez-le fonctionner en direct dans la [documentation](https://nuxt-reviews.netlify.app/guide/components) et le [playground](https://nuxt-reviews.netlify.app/playground).

## Installation rapide

Installez le module dans votre application Nuxt avec une seule commande :

```bash
npx nuxi module add nuxt-reviews
```

Ajoutez à `nuxt.config.ts` :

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

## Fonctionnement

Le module propose **deux modes** de récupération des avis :

| Mode | Endpoint | Composable | Description |
|---|---|---|---|
| **Tous (agrégé)** | `GET /api/_reviews` | `useReviews()` | Interroge tous les fournisseurs configurés **en parallèle** et fusionne les résultats en une liste triée par date |
| **Un seul fournisseur** | `GET /api/_reviews/google` | `useReviews({ provider: 'google' })` | Interroge uniquement le fournisseur indiqué |

### Mode agrégé (tous les fournisseurs)

Tous les fournisseurs configurés sont appelés **simultanément** via `Promise.allSettled`. Si l'un échoue (ex. clé d'API expirée), les autres répondent quand même — les échecs apparaissent dans le tableau `errors`.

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

Exemples de réponses JSON : [documentation REST API](https://nuxt-reviews.netlify.app/guide/rest-api) · types : [référence des types](https://nuxt-reviews.netlify.app/api/types).

### Mode fournisseur unique

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews({ provider: 'trustpilot' })
</script>
```

```
GET /api/_reviews/trustpilot
GET /api/_reviews/google?language=en&limit=5
```

### Gestion des erreurs (échec partiel)

En mode agrégé, un fournisseur en échec ne casse pas la requête : les autres répondent et l'échec figure dans le tableau `errors` de la réponse ([exemple](https://nuxt-reviews.netlify.app/guide/rest-api#partial-failure)).

### Options du composable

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

### Accès direct à l'API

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

## Modération de contenu

Le filtrage de toxicité côté serveur (OpenAI Moderation) s'applique à chaque avis avant qu'il n'atteigne votre frontend. Les notes agrégées sont calculées sur la liste finale filtrée.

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

| Action | Comportement |
|---|---|
| `filter` | Les avis toxiques sont **retirés** de la réponse (sites publics) |
| `flag` | Tous les avis sont renvoyés ; les toxiques reçoivent un champ `moderation` (tableaux de bord admin) |

`0.7` est recommandé pour `toxicityThreshold` ; `0.5` est agressif, `0.9` n'attrape que les cas extrêmes. `process.env.OPENAI_API_KEY` ci-dessus est lu **au moment du build** ; pour définir ou remplacer la clé **à l'exécution**, utilisez `NUXT_REVIEWS_MODERATION_API_KEY`, qui est prioritaire. Guide complet et exemples d'avis signalés : [documentation de modération](https://nuxt-reviews.netlify.app/guide/moderation).

La prise en charge de Perspective API a été retirée : Google a [arrêté le service](https://perspectiveapi.com/) après le 31 décembre 2026.

## Kit de composants

Quatre composants sans dépendance sont enregistrés automatiquement : `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>` et `<ReviewSummary>`.

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews()
</script>

<template>
  <ReviewSummary :aggregate="aggregate" title="Guest Reviews" />
  <ReviewList :reviews="reviews" :loading="pending" :columns="2" show-provider />
</template>
```

Props, slots et exemples en direct : [documentation du kit de composants](https://nuxt-reviews.netlify.app/guide/components).

## Schema.org JSON-LD

`useReviewSchema` injecte automatiquement les données structurées pour les rich snippets Google (étoiles dans les résultats de recherche) :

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

Génère un bloc `<script type="application/ld+json">` avec `AggregateRating` et jusqu'à 20 entrées `Review` — le minimum requis par Google pour afficher des étoiles dans les résultats.

## Fournisseurs

| | Fournisseur | Gratuit | Pagination | Notes |
|---|---|---|---|---|
| 🎭 | **Mock** | Oui | Non | 12 avis multilingues, aucune clé d'API requise |
| <img src="https://cdn.simpleicons.org/google" alt="" height="18" /> | **Google Places** | 200 $/mois de crédit | Non (5 max) | API officielle, avis limités |
| <img src="https://cdn.simpleicons.org/trustpilot" alt="" height="18" /> | **Trustpilot** | Oui | Oui | Meilleure option gratuite avec pagination complète |
| <img src="https://serpapi.com/favicon.ico" alt="" height="18" /> | **SerpAPI** | Non (~50 $/mois) | Oui | Avis Google sans la limite de 5 |
| 🔎 | **Outscraper** | Offre gratuite | Oui | Paiement à l'usage, adapté aux gros volumes |
| <img src="https://signalshelf.dev/favicon.svg" alt="" height="18" /> | **[SignalShelf](https://signalshelf.dev/platforms/google-maps)** | 1 000 crédits gratuits | Oui | Une clé pour Google Maps, Trustpilot, Google Play et App Store, plus un résumé Tripadvisor et des analyses d'avis ; facturé à la requête |
| <img src="https://cdn.simpleicons.org/bookingdotcom" alt="" height="18" /> | **Booking.com** *(bêta)* | Partenaires uniquement | Oui | Nécessite des identifiants Connectivity Partner |

### Fournisseur à l'honneur : SignalShelf

<a href="https://signalshelf.dev/platforms/google-maps">
  <img src="https://signalshelf.dev/social-card.png" alt="SignalShelf — Google Maps places and reviews, plus 30+ other platforms, under one API key" width="480" />
</a>

[**SignalShelf**](https://signalshelf.dev/platforms/google-maps) — Lieux et avis Google Maps, plus plus de 30 autres plateformes, avec une seule clé d'API. Paiement à l'usage.

## Variables d'environnement

Les clés d'API sont injectées via la runtime config et peuvent être surchargées avec le préfixe `NUXT_` :

```env
NUXT_REVIEWS_PROVIDERS_GOOGLE_API_KEY=...
NUXT_REVIEWS_PROVIDERS_TRUSTPILOT_API_KEY=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_ID=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_SECRET=...
```

## Contribuer

<details>
  <summary>Développement local</summary>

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

## Licence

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
