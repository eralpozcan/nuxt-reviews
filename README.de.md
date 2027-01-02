<p align="center">
  <img src="https://nuxt-reviews.netlify.app/logo.png" alt="nuxt-reviews" width="400" />
</p>

<h1 align="center">nuxt-reviews</h1>

<p align="center">
  Bewertungen von Google Places, Trustpilot, Booking.com und mehr mit einem einzigen Composable abrufen, normalisieren und aggregieren.
  <br>Typsicher, gecacht, moderiert — mit integriertem Schema.org JSON-LD.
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

<p align="center"><a href="README.md">English</a> · <a href="README.tr.md">Türkçe</a> · <b>Deutsch</b> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <a href="/CHANGELOG.md">✨  Versionshinweise</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app">📖  Online-Dokumentation</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app/playground">🟢  Online-Playground</a>
</p>

<p align="center">
  <b>Inhalt:</b> <a href="#funktionen">Funktionen</a> · <a href="#ohne-api-key-ausprobieren">Ohne API-Key ausprobieren</a> · <a href="#schnellstart">Schnellstart</a> · <a href="#so-funktioniert-es">So funktioniert es</a> · <a href="#inhaltsmoderation">Inhaltsmoderation</a> · <a href="#komponenten-kit">Komponenten-Kit</a> · <a href="#schemaorg-json-ld">Schema.org JSON-LD</a> · <a href="#provider">Provider</a> · <a href="#umgebungsvariablen">Umgebungsvariablen</a> · <a href="#mitwirken">Mitwirken</a>
</p>

## Funktionen

- 🔌  **Multi-Provider** — Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf, Booking.com *(Beta)*
- 🎭  **Mock-Provider** — Mehrsprachige Testbewertungen für die Entwicklung (kein API-Key nötig)
- 🔄  **Normalisierte Daten** — Alle Bewertungen werden auf ein einheitliches, Schema.org-basiertes Interface abgebildet
- 📊  **Gesamtbewertungen** — Automatischer Durchschnitt, Summe und Sterneverteilung
- 🛡️  **Inhaltsmoderation** — Toxizitätsfilter über OpenAI
- ⚡  **Server-seitiges Caching** — Integrierte Nitro-Cached-Handler
- 🧩  **Auto-Import** — `useReviews()` und `useReviewSchema()` funktionieren sofort
- 🎨  **Komponenten-Kit** — `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>`, `<ReviewSummary>` sofort einsetzbar
- 🔍  **Schema.org JSON-LD** — Strukturierte Daten für Google Rich Snippets automatisch einfügen
- 🎯  **Typsicher** — Volle TypeScript-Unterstützung mit providerspezifischen Konfigurationen

## Ohne API-Key ausprobieren

Der integrierte Mock-Provider braucht keine Zugangsdaten — ideal für einen ersten Eindruck:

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

Live in Aktion sehen Sie es in der [Dokumentation](https://nuxt-reviews.netlify.app/guide/components) und im [Playground](https://nuxt-reviews.netlify.app/playground).

## Schnellstart

Installieren Sie das Modul mit einem Befehl in Ihrer Nuxt-Anwendung:

```bash
npx nuxi module add nuxt-reviews
```

In `nuxt.config.ts` hinzufügen:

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

## So funktioniert es

Das Modul bietet **zwei Modi** zum Abrufen von Bewertungen:

| Modus | Endpoint | Composable | Beschreibung |
|---|---|---|---|
| **Alle (aggregiert)** | `GET /api/_reviews` | `useReviews()` | Ruft alle konfigurierten Provider **parallel** ab und führt sie zu einer nach Datum sortierten Liste zusammen |
| **Einzelner Provider** | `GET /api/_reviews/google` | `useReviews({ provider: 'google' })` | Ruft nur den angegebenen Provider ab |

### Aggregierter Modus (alle Provider)

Alle konfigurierten Provider werden über `Promise.allSettled` **gleichzeitig** aufgerufen. Schlägt ein Provider fehl (z. B. abgelaufener API-Key), liefern die anderen trotzdem Ergebnisse — fehlgeschlagene Provider erscheinen im `errors`-Array.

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

Beispiel-JSON-Antworten: [REST-API-Doku](https://nuxt-reviews.netlify.app/guide/rest-api) · Typen: [Typ-Referenz](https://nuxt-reviews.netlify.app/api/types).

### Einzel-Provider-Modus

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews({ provider: 'trustpilot' })
</script>
```

```
GET /api/_reviews/trustpilot
GET /api/_reviews/google?language=en&limit=5
```

### Fehlerbehandlung (Teilausfall)

Im aggregierten Modus bricht ein fehlschlagender Provider die Anfrage nicht ab: Die anderen liefern weiter, und der Fehler steht im `errors`-Array der Antwort ([Beispiel](https://nuxt-reviews.netlify.app/guide/rest-api#partial-failure)).

### Composable-Optionen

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

### Direkter API-Zugriff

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

## Inhaltsmoderation

Serverseitige Toxizitätsfilterung (OpenAI Moderation) läuft für jede Bewertung, bevor sie Ihr Frontend erreicht. Gesamtbewertungen werden aus der endgültigen, gefilterten Liste berechnet.

### Konfiguration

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

| Aktion | Verhalten |
|---|---|
| `filter` | Toxische Bewertungen werden aus der Antwort **entfernt** (öffentliche Websites) |
| `flag` | Alle Bewertungen werden zurückgegeben; toxische erhalten ein `moderation`-Feld (Admin-Dashboards) |

Für `toxicityThreshold` wird `0.7` empfohlen; `0.5` ist aggressiv, `0.9` erfasst nur Extremfälle. `process.env.OPENAI_API_KEY` oben wird **beim Build** gelesen; um den Key **zur Laufzeit** zu setzen oder zu ersetzen, `NUXT_REVIEWS_MODERATION_API_KEY` verwenden, dieser Wert hat Vorrang. Vollständige Anleitung und Beispiele markierter Bewertungen: [Moderations-Doku](https://nuxt-reviews.netlify.app/guide/moderation).

Die Unterstützung für Perspective API wurde entfernt: Google hat den Dienst nach dem 31. Dezember 2026 [eingestellt](https://perspectiveapi.com/).

## Komponenten-Kit

Vier abhängigkeitsfreie Komponenten werden automatisch registriert: `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>` und `<ReviewSummary>`.

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews()
</script>

<template>
  <ReviewSummary :aggregate="aggregate" title="Guest Reviews" />
  <ReviewList :reviews="reviews" :loading="pending" :columns="2" show-provider />
</template>
```

Props, Slots und Live-Beispiele: [Komponenten-Doku](https://nuxt-reviews.netlify.app/guide/components).

## Schema.org JSON-LD

`useReviewSchema` fügt automatisch strukturierte Daten für Google Rich Snippets ein (Sternebewertungen in den Suchergebnissen):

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

Erzeugt einen `<script type="application/ld+json">`-Block mit `AggregateRating` und bis zu 20 einzelnen `Review`-Einträgen — das Minimum, das Google für Sterne in den Suchergebnissen braucht.

## Provider

| | Provider | Kostenlos | Paginierung | Hinweise |
|---|---|---|---|---|
| 🎭 | **Mock** | Ja | Nein | 12 mehrsprachige Bewertungen, kein API-Key nötig |
| <img src="https://cdn.simpleicons.org/google" alt="" height="18" /> | **Google Places** | 200 $/Monat Guthaben | Nein (max. 5) | Offizielle API, begrenzte Bewertungen |
| <img src="https://cdn.simpleicons.org/trustpilot" alt="" height="18" /> | **Trustpilot** | Ja | Ja | Beste kostenlose Option mit voller Paginierung |
| <img src="https://serpapi.com/favicon.ico" alt="" height="18" /> | **SerpAPI** | Nein (~50 $/Monat) | Ja | Google-Bewertungen ohne 5er-Limit |
| 🔎 | **Outscraper** | Gratis-Kontingent | Ja | Nutzungsbasiert, gut für große Mengen |
| <img src="https://signalshelf.dev/favicon.svg" alt="" height="18" /> | **[SignalShelf](https://signalshelf.dev/platforms/google-maps)** | 1.000 Gratis-Credits | Ja | Ein Key für Google Maps, Trustpilot, Google Play & App Store, plus Tripadvisor-Zusammenfassung und Review-Insights; Abrechnung pro Anfrage |
| <img src="https://cdn.simpleicons.org/bookingdotcom" alt="" height="18" /> | **Booking.com** *(Beta)* | Nur Partner | Ja | Connectivity-Partner-Zugangsdaten erforderlich |

### Empfohlener Provider: SignalShelf

<a href="https://signalshelf.dev/platforms/google-maps">
  <img src="https://signalshelf.dev/social-card.png" alt="SignalShelf — Google Maps places and reviews, plus 30+ other platforms, under one API key" width="480" />
</a>

[**SignalShelf**](https://signalshelf.dev/platforms/google-maps) — Google-Maps-Orte und -Bewertungen plus über 30 weitere Plattformen, unter einem API-Key. Pay as you go.

## Umgebungsvariablen

API-Keys werden über die Runtime-Config injiziert und lassen sich mit dem Präfix `NUXT_` überschreiben:

```env
NUXT_REVIEWS_PROVIDERS_GOOGLE_API_KEY=...
NUXT_REVIEWS_PROVIDERS_TRUSTPILOT_API_KEY=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_ID=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_SECRET=...
```

## Mitwirken

<details>
  <summary>Lokale Entwicklung</summary>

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

## Lizenz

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
