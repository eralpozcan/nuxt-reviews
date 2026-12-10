<script setup lang="ts">
const { seo } = useAppConfig()
const route = useRoute()

const canonicalUrl = computed(() => `https://nuxt-reviews.netlify.app${route.path}`)

const { data: navigation } = await useAsyncData('navigation', () => queryCollectionNavigation('docs'))
const { data: files } = useLazyAsyncData('search', () => queryCollectionSearchSections('docs'), {
  server: false
})

useHead({
  meta: [
    { name: 'viewport', content: 'width=device-width, initial-scale=1' },
    { name: 'theme-color', content: '#10b981' },
    { name: 'author', content: 'Eralp Özcan' },
    { name: 'keywords', content: 'nuxt, nuxt module, reviews, google places, trustpilot, booking.com, schema.org, json-ld, review aggregation' }
  ],
  link: [
    { rel: 'icon', href: '/favicon.ico' },
    { rel: 'canonical', href: canonicalUrl },
    { rel: 'alternate', type: 'text/plain', href: '/llms.txt', title: 'llms.txt' }
  ],
  script: [{
    type: 'application/ld+json',
    innerHTML: JSON.stringify({
      '@context': 'https://schema.org',
      '@type': 'WebSite',
      'name': 'nuxt-reviews',
      'url': 'https://nuxt-reviews.netlify.app',
      'inLanguage': 'en',
      'publisher': { '@type': 'Person', 'name': 'Eralp Özcan', 'url': 'https://github.com/eralpozcan' }
    })
  }],
  htmlAttrs: {
    lang: 'en'
  }
})

useSeoMeta({
  titleTemplate: `%s - ${seo?.siteName}`,
  ogSiteName: seo?.siteName,
  ogType: 'website',
  ogLocale: 'en_US',
  robots: 'index, follow, max-snippet:-1, max-image-preview:large',
  twitterCard: 'summary_large_image'
})

provide('navigation', navigation)
</script>

<template>
  <UApp>
    <NuxtLoadingIndicator />

    <AppHeader />

    <UMain>
      <NuxtLayout>
        <NuxtPage />
      </NuxtLayout>
    </UMain>

    <AppFooter />

    <ClientOnly>
      <LazyUContentSearch
        :files="files"
        :navigation="navigation"
      />
    </ClientOnly>
  </UApp>
</template>
