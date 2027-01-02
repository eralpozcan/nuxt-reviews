<p align="center">
  <img src="https://nuxt-reviews.netlify.app/logo.png" alt="nuxt-reviews" width="400" />
</p>

<h1 align="center">nuxt-reviews</h1>

<p align="center">
  Google Places, Trustpilot, Booking.com ve daha fazlasından yorumları tek bir composable ile çekin, normalize edin ve birleştirin.
  <br>Tip güvenli, önbellekli, moderasyonlu — Schema.org JSON-LD dahil.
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

<p align="center"><a href="README.md">English</a> · <b>Türkçe</b> · <a href="README.de.md">Deutsch</a> · <a href="README.es.md">Español</a> · <a href="README.fr.md">Français</a></p>

<p align="center">
  <a href="/CHANGELOG.md">✨  Sürüm Notları</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app">📖  Çevrimiçi Dokümantasyon</a>&nbsp;&nbsp;·&nbsp;&nbsp;<a href="https://nuxt-reviews.netlify.app/playground">🟢  Çevrimiçi Playground</a>
</p>

<p align="center">
  <b>İçindekiler:</b> <a href="#özellikler">Özellikler</a> · <a href="#api-anahtarı-olmadan-deneyin">API Anahtarı Olmadan Deneyin</a> · <a href="#hızlı-kurulum">Hızlı Kurulum</a> · <a href="#nasıl-çalışır">Nasıl Çalışır</a> · <a href="#içerik-moderasyonu">İçerik Moderasyonu</a> · <a href="#bileşen-seti">Bileşen Seti</a> · <a href="#schemaorg-json-ld">Schema.org JSON-LD</a> · <a href="#sağlayıcılar">Sağlayıcılar</a> · <a href="#ortam-değişkenleri">Ortam Değişkenleri</a> · <a href="#katkıda-bulunma">Katkıda Bulunma</a>
</p>

## Özellikler

- 🔌  **Çoklu sağlayıcı** — Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf, Booking.com *(beta)*
- 🎭  **Mock sağlayıcı** — Geliştirme için çok dilli sahte yorumlar (API anahtarı gerekmez)
- 🔄  **Normalize veri** — Tüm yorumlar Schema.org tabanlı tek bir arayüze dönüştürülür
- 📊  **Toplu puanlar** — Otomatik ortalama, toplam ve yıldız dağılımı
- 🛡️  **İçerik moderasyonu** — OpenAI ile toksisite filtreleme
- ⚡  **Sunucu taraflı önbellek** — Yerleşik Nitro cached handler'lar
- 🧩  **Otomatik import** — `useReviews()` ve `useReviewSchema()` composable'ları kutudan çıktığı gibi çalışır
- 🎨  **Bileşen seti** — `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>`, `<ReviewSummary>` kullanıma hazır
- 🔍  **Schema.org JSON-LD** — Google zengin sonuçları için yapılandırılmış veriyi otomatik ekler
- 🎯  **Tip güvenli** — Sağlayıcıya özel yapılandırmalarla tam TypeScript desteği

## API Anahtarı Olmadan Deneyin

Yerleşik mock sağlayıcı kimlik bilgisi gerektirmez — ilk bakış için ideal:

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

Canlı çalışırken görmek için [dokümanlara](https://nuxt-reviews.netlify.app/guide/components) ve [playground](https://nuxt-reviews.netlify.app/playground)'a bakın.

## Hızlı Kurulum

Modülü Nuxt uygulamanıza tek komutla ekleyin:

```bash
npx nuxi module add nuxt-reviews
```

`nuxt.config.ts` dosyasına ekleyin:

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

## Nasıl Çalışır

Modül yorumları çekmek için **iki mod** sunar:

| Mod | Endpoint | Composable | Açıklama |
|---|---|---|---|
| **Tümü (birleştirilmiş)** | `GET /api/_reviews` | `useReviews()` | Yapılandırılmış tüm sağlayıcılardan **paralel** çeker, tarihe göre sıralı tek listede birleştirir |
| **Tek sağlayıcı** | `GET /api/_reviews/google` | `useReviews({ provider: 'google' })` | Yalnızca belirtilen sağlayıcıdan çeker |

### Birleştirilmiş Mod (Tüm Sağlayıcılar)

Yapılandırılmış tüm sağlayıcılar `Promise.allSettled` ile **eşzamanlı** çağrılır. Bir sağlayıcı başarısız olursa (ör. süresi dolmuş API anahtarı) diğerleri yine başarıyla döner — başarısız olanlar `errors` dizisinde listelenir.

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

Örnek JSON yanıtları: [REST API dokümanı](https://nuxt-reviews.netlify.app/guide/rest-api) · tipler: [Tip referansı](https://nuxt-reviews.netlify.app/api/types).

### Tek Sağlayıcı Modu

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews({ provider: 'trustpilot' })
</script>
```

```
GET /api/_reviews/trustpilot
GET /api/_reviews/google?language=en&limit=5
```

### Hata Yönetimi (Kısmi Başarısızlık)

Birleştirilmiş modda başarısız bir sağlayıcı isteği bozmaz: diğerleri yine döner ve hata yanıttaki `errors` dizisinde listelenir ([örnek](https://nuxt-reviews.netlify.app/guide/rest-api#partial-failure)).

### Composable Seçenekleri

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

### Doğrudan API Erişimi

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

## İçerik Moderasyonu

Sunucu taraflı toksisite filtreleme (OpenAI Moderation) her yorum frontend'inize ulaşmadan önce çalışır. Toplu puanlar nihai, filtrelenmiş listeden hesaplanır.

### Yapılandırma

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

| Aksiyon | Davranış |
|---|---|
| `filter` | Toksik yorumlar yanıttan **çıkarılır** (herkese açık siteler) |
| `flag` | Tüm yorumlar döner; toksik olanlara `moderation` alanı eklenir (yönetim panelleri) |

`toxicityThreshold` için `0.7` önerilir; `0.5` agresiftir, `0.9` yalnızca aşırı durumları yakalar. Yukarıdaki `process.env.OPENAI_API_KEY` **build sırasında** okunur; anahtarı **çalışma zamanında** vermek veya değiştirmek için `NUXT_REVIEWS_MODERATION_API_KEY` kullanın, bu değer önceliklidir. Tam rehber ve işaretlenmiş yorum örnekleri: [İçerik Moderasyonu dokümanı](https://nuxt-reviews.netlify.app/guide/moderation).

Perspective API desteği kaldırıldı: Google servisi 31 Aralık 2026 sonrasında [kapattı](https://perspectiveapi.com/).

## Bileşen Seti

Bağımlılığı olmayan dört bileşen otomatik kaydedilir: `<ReviewStars>`, `<ReviewCard>`, `<ReviewList>` ve `<ReviewSummary>`.

```vue
<script setup>
const { reviews, aggregate, pending } = useReviews()
</script>

<template>
  <ReviewSummary :aggregate="aggregate" title="Guest Reviews" />
  <ReviewList :reviews="reviews" :loading="pending" :columns="2" show-provider />
</template>
```

Prop'lar, slot'lar ve canlı örnekler: [Bileşen Seti dokümanı](https://nuxt-reviews.netlify.app/guide/components).

## Schema.org JSON-LD

`useReviewSchema`, Google zengin sonuçları (arama sonuçlarında yıldız puanları) için yapılandırılmış veriyi otomatik ekler:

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

`AggregateRating` ve en fazla 20 tekil `Review` girdisi içeren bir `<script type="application/ld+json">` bloğu üretir — Google'ın arama sonuçlarında yıldız göstermesi için gereken minimum veri.

## Sağlayıcılar

| | Sağlayıcı | Ücretsiz | Sayfalama | Notlar |
|---|---|---|---|---|
| 🎭 | **Mock** | Evet | Hayır | 12 çok dilli yorum, API anahtarı gerekmez |
| <img src="https://cdn.simpleicons.org/google" alt="" height="18" /> | **Google Places** | Aylık 200$ kredi | Hayır (en fazla 5) | Resmi API, sınırlı yorum |
| <img src="https://cdn.simpleicons.org/trustpilot" alt="" height="18" /> | **Trustpilot** | Evet | Evet | Tam sayfalamalı en iyi ücretsiz seçenek |
| <img src="https://serpapi.com/favicon.ico" alt="" height="18" /> | **SerpAPI** | Hayır (~50$/ay) | Evet | 5 yorum sınırı olmadan Google yorumları |
| 🔎 | **Outscraper** | Ücretsiz katman | Evet | Kullandıkça öde, toplu çekim için uygun |
| <img src="https://signalshelf.dev/favicon.svg" alt="" height="18" /> | **[SignalShelf](https://signalshelf.dev/platforms/google-maps)** | 1.000 ücretsiz kredi | Evet | Google Maps, Trustpilot, Google Play ve App Store için tek anahtar; ayrıca Tripadvisor özeti ve yorum analizleri; istek başına ücretlendirilir |
| <img src="https://cdn.simpleicons.org/bookingdotcom" alt="" height="18" /> | **Booking.com** *(beta)* | Yalnızca partner | Evet | Connectivity Partner kimlik bilgileri gerekir |

### Öne Çıkan Sağlayıcı: SignalShelf

<a href="https://signalshelf.dev/platforms/google-maps">
  <img src="https://signalshelf.dev/social-card.png" alt="SignalShelf — Google Maps places and reviews, plus 30+ other platforms, under one API key" width="480" />
</a>

[**SignalShelf**](https://signalshelf.dev/platforms/google-maps) — Google Maps yerleri ve yorumları, ayrıca 30'dan fazla platform, tek API anahtarıyla. Kullandıkça öde.

## Ortam Değişkenleri

API anahtarları runtime config ile enjekte edilir ve `NUXT_` önekiyle geçersiz kılınabilir:

```env
NUXT_REVIEWS_PROVIDERS_GOOGLE_API_KEY=...
NUXT_REVIEWS_PROVIDERS_TRUSTPILOT_API_KEY=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_ID=...
NUXT_REVIEWS_PROVIDERS_BOOKINGCOM_CLIENT_SECRET=...
```

## Katkıda Bulunma

<details>
  <summary>Yerel geliştirme</summary>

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

## Lisans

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
