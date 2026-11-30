import { defineEventHandler, getQuery, createError } from 'h3'
import { useRuntimeConfig } from '#imports'
import { getProvider } from '../../utils/providers'
import { buildCollection } from '../../utils/aggregate'
import { moderateReviews, moderateSummaries } from '../../utils/moderation'
import type { FetchReviewsOptions, NormalizedReview, PlatformSummary, ReviewProvider } from '../../../types'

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

  const query = getQuery(event)
  const minRating = Number(query.minRating) || reviewsConfig.minRating || undefined
  const options: FetchReviewsOptions = {
    limit: Number(query.limit) || reviewsConfig.maxReviews || 50,
    language: (query.language as string) || undefined,
    sort: (query.sort as string) || undefined,
    minRating,
  }

  const allReviews: NormalizedReview[] = []
  const summaries: PlatformSummary[] = []
  const errors: Array<{ provider: string, error: string }> = []

  // Fetch from all configured providers in parallel
  const results = await Promise.allSettled(
    configuredProviders.map(async (providerName) => {
      const providerConfig = reviewsConfig.providers[providerName]
      if (!providerConfig) return { reviews: [] }

      const provider = getProvider(providerName)
      return provider.fetchReviews(
        providerConfig as unknown as Record<string, unknown>,
        options,
      )
    }),
  )

  for (const [i, result] of results.entries()) {
    const provider = configuredProviders[i]!
    if (result.status === 'fulfilled') {
      allReviews.push(...result.value.reviews)
      if ('summaries' in result.value && result.value.summaries) {
        summaries.push(...result.value.summaries)
      }
    }
    else {
      console.error(`[nuxt-reviews] Provider ${provider} fetch failed:`, result.reason)
      errors.push({
        provider,
        error: 'Provider fetch failed',
      })
    }
  }

  // Filter by minimum rating
  let filtered = minRating
    ? allReviews.filter(r => r.rating >= minRating)
    : allReviews

  // Content moderation
  let moderatedSummaries: typeof summaries | undefined = summaries
  if (reviewsConfig.moderation?.enabled) {
    filtered = await moderateReviews(filtered, reviewsConfig.moderation)
    moderatedSummaries = await moderateSummaries(summaries, reviewsConfig.moderation)
  }

  // Sort all reviews by date (newest first)
  filtered.sort((a, b) =>
    new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime(),
  )

  return {
    ...buildCollection(filtered),
    summaries: moderatedSummaries?.length ? moderatedSummaries : undefined,
    errors: errors.length > 0 ? errors : undefined,
  }
})
