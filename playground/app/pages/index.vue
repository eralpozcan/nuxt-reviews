<script setup lang="ts">
const faqs = [
  { q: 'What is nuxt-reviews?', a: 'nuxt-reviews is an open-source Nuxt module that fetches reviews from Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf and Booking.com and normalizes them into one Schema.org-based format.' },
  { q: 'Can I try it without an API key?', a: 'Yes. The built-in mock provider returns 12 multilingual hotel reviews with no configuration, and the docs examples run on it live.' },
  { q: 'Does it support Schema.org structured data?', a: 'Yes. The useReviewSchema() composable injects Review and AggregateRating JSON-LD for Google rich results.' },
  { q: 'How do I install it?', a: 'Run `npx nuxi module add nuxt-reviews`, then configure the providers you need under the reviews key in nuxt.config.ts.' },
  { q: 'Does it filter toxic reviews?', a: 'Yes. Optional content moderation uses OpenAI and can filter or flag flagged reviews.' }
]

useSeoMeta({
  titleTemplate: '',
  title: 'nuxt-reviews — Nuxt module for aggregating reviews',
  ogTitle: 'nuxt-reviews — Nuxt module for aggregating reviews',
  description: 'Fetch and aggregate reviews from Google Places, Trustpilot, Booking.com and more with a single Nuxt module. Typed, cached, moderated, with Schema.org JSON-LD.',
  ogDescription: 'Fetch and aggregate reviews from Google Places, Trustpilot, Booking.com and more with a single Nuxt module. Typed, cached, moderated, with Schema.org JSON-LD.'
})

defineOgImageComponent('Docs.satori', {
  headline: 'Nuxt Module',
  title: 'nuxt-reviews',
  description: 'Fetch and aggregate reviews from Google Places, Trustpilot, Booking.com and more with a single Nuxt module.'
})

useHead({
  script: [
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'SoftwareApplication',
        'name': 'nuxt-reviews',
        'description': 'Nuxt module for fetching and aggregating reviews from multiple platforms. Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf, Booking.com — all normalized into one unified format.',
        'url': 'https://nuxt-reviews.netlify.app',
        'applicationCategory': 'DeveloperApplication',
        'operatingSystem': 'Nuxt',
        'offers': {
          '@type': 'Offer',
          'price': '0',
          'priceCurrency': 'USD'
        },
        'softwareVersion': 'latest',
        'screenshot': 'https://nuxt-reviews.netlify.app/logo.png'
      })
    },
    {
      type: 'application/ld+json',
      innerHTML: JSON.stringify({
        '@context': 'https://schema.org',
        '@type': 'FAQPage',
        'mainEntity': faqs.map(f => ({
          '@type': 'Question',
          'name': f.q,
          'acceptedAnswer': { '@type': 'Answer', 'text': f.a }
        }))
      })
    }
  ]
})
</script>

<template>
  <div>
    <div class="flex flex-col items-center justify-center text-center py-24 px-4">
      <img
        src="/logo.png"
        alt="nuxt-reviews"
        class="w-64 mb-6"
      >
      <h1 class="text-5xl font-bold mb-4">
        <span class="text-primary">nuxt</span>-reviews
      </h1>
      <p class="text-xl text-muted max-w-2xl mb-10">
        Fetch and aggregate reviews from multiple platforms with a single Nuxt module.
        Google Places, Trustpilot, SerpAPI, Outscraper, SignalShelf, Booking.com — all normalized into one unified format.
      </p>
      <div class="flex gap-3">
        <UButton
          to="/getting-started"
          label="Get Started"
          icon="i-lucide-arrow-right"
          size="xl"
        />
        <UButton
          to="/playground"
          label="Playground"
          icon="i-lucide-play"
          size="xl"
          variant="subtle"
        />
      </div>
    </div>

    <div class="max-w-5xl mx-auto px-4 pb-24">
      <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <UPageCard
          title="Multi-Provider"
          description="Fetch reviews from Google Places, Trustpilot, SerpAPI, Outscraper, and SignalShelf with a unified API."
          icon="i-lucide-layers"
        />
        <UPageCard
          title="Auto Composable"
          description="Use the useReviews() composable for reactive, type-safe review data in your components."
          icon="i-lucide-code"
        />
        <UPageCard
          title="Content Moderation"
          description="Built-in moderation via OpenAI to filter toxic reviews automatically."
          icon="i-lucide-shield-check"
        />
        <UPageCard
          title="Smart Caching"
          description="Server-side caching with configurable TTL to minimize API calls and costs."
          icon="i-lucide-database"
        />
        <UPageCard
          title="Type-Safe"
          description="Full TypeScript support with normalized types based on Schema.org/Review."
          icon="i-lucide-file-type"
        />
        <UPageCard
          title="Zero Config"
          description="Add your API keys, define providers, and you're ready to go. Sensible defaults included."
          icon="i-lucide-zap"
        />
      </div>

      <section class="mt-20 max-w-3xl mx-auto">
        <h2 class="text-2xl font-bold mb-6">
          Frequently asked questions
        </h2>
        <dl class="space-y-6">
          <div
            v-for="f in faqs"
            :key="f.q"
          >
            <dt class="font-semibold">
              {{ f.q }}
            </dt>
            <dd class="text-muted mt-1">
              {{ f.a }}
            </dd>
          </div>
        </dl>
      </section>
    </div>
  </div>
</template>
