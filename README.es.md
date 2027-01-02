<p align="center">
  <img src="https://nuxt-reviews.netlify.app/logo.png" alt="nuxt-reviews" width="400" />
</p>

<h1 align="center">nuxt-reviews</h1>

<p align="center">
  Obtén, normaliza y agrega reseñas de Google Places, Trustpilot, Booking.com y más con un único composable.
  <br>Tipado, con caché, moderado — con Schema.org JSON-LD integrado.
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

<p align="center"><a href="README.md">English</a> · <a href="README.tr.md">Türkçe</a> · <a href="README.de.md">Deutsch</a> · <b>Español</b> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <a href="/CHANGELOG.md">✨  Notas de la versión</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app">📖  Documentación en línea</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app/playground">🟢  Playground en línea</a>
</p>

<p align="center">
  <b>Contenido:</b> <a href="#características">Características</a> · <a href="#pruébalo-sin-clave-de-api">Pruébalo sin clave de API</a> · <a href="#configuración-rápida">Configuración rápida</a> · <a href="#cómo-funciona">Cómo funciona</a> · <a href="#moderación-de-contenido">Moderación de contenido</a> · <a href="#kit-de-componentes">Kit de componentes</a> · <a href="#schemaorg-json-ld">Schema.org JSON-LD</a> · <a href="#proveedores">Proveedores</a> · <a href="#variables-de-entorno">Variables de entorno</a> · <a href="#contribución">Contribución</a>
</p>

## Características

- 🔌  **Multiproveedor** — Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf, Booking.com *(beta)*
- 🎭  **Proveedor mock** — Reseñas falsas multilingües para desarrollo (sin claves de API)
- 🔄  **Datos normalizados** — Todas las reseñas se mapean a una única interfaz basada en Schema.org
- 📊  **Valoraciones agregadas** — Media, total y distribución de estrellas automáticos
- 🛡️  **Moderación de contenido** — Filtrado de toxicidad con OpenAI
- ⚡  **Caché del servidor** — Cached handlers de Nitro integrados
- 🧩  **Auto-importado** — Los composables `useReviews()` y `useReviewSchema()` funcionan de inmediato
- 🎨  **Kit de componentes** — `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>`, `<ReviewSummary>` listos para usar
- 🔍  **Schema.org JSON-LD** — Inyecta automáticamente datos estructurados para los rich snippets de Google
- 🎯  **Tipado seguro** — Soporte completo de TypeScript con configuraciones por proveedor

## Pruébalo sin clave de API

El proveedor mock integrado no necesita credenciales — ideal para una primera prueba:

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

Míralo funcionando en vivo en la [documentación](https://nuxt-reviews.netlify.app/guide/components) y en el [playground](https://nuxt-reviews.netlify.app/playground).

## Configuración rápida

Instala el módulo en tu aplicación Nuxt con un solo comando:

```bash
npx nuxi module add nuxt-reviews
```

Añade a `nuxt.config.ts`:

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

## Cómo funciona

El módulo ofrece **dos modos** para obtener reseñas:

| Modo | Endpoint | Composable | Descripción |
|---|---|---|---|
| **Todos (agregado)** | `GET /api/_reviews` | `useReviews()` | Obtiene de todos los proveedores configurados **en paralelo** y los une en una lista ordenada por fecha |
| **Un solo proveedor** | `GET /api/_reviews/google` | `useReviews({ provider: 'google' })` | Obtiene solo del proveedor indicado |

### Modo agregado (todos los proveedores)

Todos los proveedores configurados se llaman **simultáneamente** con `Promise.allSettled`. Si uno falla (p. ej. clave de API caducada), los demás siguen respondiendo — los fallidos aparecen en el array `errors`.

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

Ejemplos de respuestas JSON: [documentación de la REST API](https://nuxt-reviews.netlify.app/guide/rest-api) · tipos: [referencia de tipos](https://nuxt-reviews.netlify.app/api/types).

### Modo de un solo proveedor

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews({ provider: 'trustpilot' })
</script>
```

```
GET /api/_reviews/trustpilot
GET /api/_reviews/google?language=en&limit=5
```

### Gestión de errores (fallo parcial)

En modo agregado, un proveedor que falla no rompe la petición: los demás responden y el fallo aparece en el array `errors` de la respuesta ([ejemplo](https://nuxt-reviews.netlify.app/guide/rest-api#partial-failure)).

### Opciones del composable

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

### Acceso directo a la API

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

## Moderación de contenido

El filtrado de toxicidad en el servidor (OpenAI Moderation) se ejecuta en cada reseña antes de llegar a tu frontend. Las valoraciones agregadas se calculan sobre la lista final filtrada.

### Configuración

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

| Acción | Comportamiento |
|---|---|
| `filter` | Las reseñas tóxicas se **eliminan** de la respuesta (sitios públicos) |
| `flag` | Se devuelven todas las reseñas; las tóxicas incluyen un campo `moderation` (paneles de administración) |

Se recomienda `0.7` para `toxicityThreshold`; `0.5` es agresivo y `0.9` solo detecta casos extremos. `process.env.OPENAI_API_KEY` del ejemplo se lee **en el build**; para definir o reemplazar la clave **en tiempo de ejecución**, usa `NUXT_REVIEWS_MODERATION_API_KEY`, que tiene prioridad. Guía completa y ejemplos de reseñas marcadas: [documentación de moderación](https://nuxt-reviews.netlify.app/guide/moderation).

Se eliminó la compatibilidad con Perspective API: Google [cerró el servicio](https://perspectiveapi.com/) después del 31 de diciembre de 2026.

## Kit de componentes

Cuatro componentes sin dependencias se registran automáticamente: `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>` y `<ReviewSummary>`.

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews()
</script>

<template>
  <ReviewSummary :aggregate="aggregate" title="Guest Reviews" />
  <ReviewList :reviews="reviews" :loading="pending" :columns="2" show-provider />
</template>
```

Props, slots y ejemplos en vivo: [documentación del kit de componentes](https://nuxt-reviews.netlify.app/guide/components).

## Schema.org JSON-LD

`useReviewSchema` inyecta automáticamente datos estructurados para los rich snippets de Google (estrellas en los resultados de búsqueda):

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

Genera un bloque `<script type="application/ld+json">` con `AggregateRating` y hasta 20 entradas `Review` individuales — lo mínimo que Google necesita para mostrar estrellas en los resultados.

## Proveedores

| | Proveedor | Gratis | Paginación | Notas |
|---|---|---|---|---|
| 🎭 | **Mock** | Sí | No | 12 reseñas multilingües, sin clave de API |
| <img src="https://cdn.simpleicons.org/google" alt="" height="18" /> | **Google Places** | 200 $/mes de crédito | No (máx. 5) | API oficial, reseñas limitadas |
| <img src="https://cdn.simpleicons.org/trustpilot" alt="" height="18" /> | **Trustpilot** | Sí | Sí | La mejor opción gratuita con paginación completa |
| <img src="https://serpapi.com/favicon.ico" alt="" height="18" /> | **SerpAPI** | No (~50 $/mes) | Sí | Reseñas de Google sin el límite de 5 |
| 🔎 | **Outscraper** | Nivel gratuito | Sí | Pago por uso, bueno para volúmenes grandes |
| <img src="https://signalshelf.dev/favicon.svg" alt="" height="18" /> | **[SignalShelf](https://signalshelf.dev/platforms/google-maps)** | 1.000 créditos gratis | Sí | Una clave para Google Maps, Trustpilot, Google Play y App Store, más resumen de Tripadvisor e insights de reseñas; se factura por petición |
| <img src="https://cdn.simpleicons.org/bookingdotcom" alt="" height="18" /> | **Booking.com** *(beta)* | Solo partners | Sí | Requiere credenciales de Connectivity Partner |

### Proveedor destacado: SignalShelf

<a href="https://signalshelf.dev/platforms/google-maps">
  <img src="https://signalshelf.dev/social-card.png" alt="SignalShelf — Google Maps places and reviews, plus 30+ other platforms, under one API key" width="480" />
</a>

[**SignalShelf**](https://signalshelf.dev/platforms/google-maps) — Lugares y reseñas de Google Maps, más de 30 plataformas adicionales, con una sola clave de API. Pago por uso.

## Variables de entorno

Las claves de API se inyectan mediante la runtime config y se pueden sobrescribir con el prefijo `NUXT_`:

```env
NUXT_REVIEWS_PROVIDERS_GOOGLE_API_KEY=...
NUXT_REVIEWS_PROVIDERS_TRUSTPILOT_API_KEY=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_ID=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_SECRET=...
```

## Contribución

<details>
  <summary>Desarrollo local</summary>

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

## Licencia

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
