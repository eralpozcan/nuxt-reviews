import { defineEventHandler, getQuery, createError } from 'h3'
import { useRuntimeConfig } from '#imports'
import { buildCollection } from '../../utils/aggregate'
import { loadReviews } from '../../utils/load'
import { parseReviewsQuery, safeErrorMessage } from '../../utils/request'
import type { NormalizedReview, PlatformSummary, ReviewProvider } from '../../../types'

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const reviewsConfig = config.reviews
  const configuredProviders = Object.keys(reviewsConfig.providers) as ReviewProvider[]

  if (configuredProviders.length === 0) {
    throw createError({
      statusCode: 400,
      message: 'No review providers configured. Add providers in nuxt.config reviews.providers',
    })
  }

  const { options, minRating } = parseReviewsQuery({ ...getQuery(event), pageToken: undefined }, reviewsConfig)

  const allReviews: NormalizedReview[] = []
  const summaries: PlatformSummary[] = []
  const fetchedAt: string[] = []
  const errors: Array<{ provider: string, error: string }> = []

  // Fetch from all configured providers in parallel
  const results = await Promise.allSettled(
    configuredProviders.map(async (providerName) => {
      const providerConfig = reviewsConfig.providers[providerName]
      if (!providerConfig) return { reviews: [], fetchedAt: undefined }

      return loadReviews(
        providerName,
        providerConfig as unknown as Record<string, unknown>,
        options,
        reviewsConfig.moderation,
      )
    }),
  )

  for (const [i, result] of results.entries()) {
    const provider = configuredProviders[i]!
    if (result.status === 'fulfilled') {
      allReviews.push(...result.value.reviews)
      if (result.value.fetchedAt) fetchedAt.push(result.value.fetchedAt)
      if ('summaries' in result.value && result.value.summaries) {
        summaries.push(...result.value.summaries)
      }
    }
    else {
      console.error(`[nuxt-reviews] Provider ${provider} fetch failed:`, safeErrorMessage(result.reason))
      errors.push({
        provider,
        error: 'Provider fetch failed',
      })
    }
  }

  // Sort all reviews by date (newest first, undated last)
  allReviews.sort((a, b) => (Date.parse(b.publishedAt) || 0) - (Date.parse(a.publishedAt) || 0))

  return {
    // minRating only hides reviews: the aggregate still covers all of them
    ...buildCollection(allReviews),
    reviews: minRating ? allReviews.filter(r => r.rating >= minRating) : allReviews,
    // Providers are cached separately: report the oldest data
    fetchedAt: fetchedAt.sort()[0] || new Date().toISOString(),
    summaries: summaries.length > 0 ? summaries : undefined,
    errors: errors.length > 0 ? errors : undefined,
  }
})
