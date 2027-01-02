import { defineEventHandler, getQuery, createError } from 'h3'
import { useRuntimeConfig } from '#imports'
import { buildCollection } from '../../utils/aggregate'
import { loadReviews } from '../../utils/load'
import { RateLimitError } from '../../utils/rate-limit'
import { parseReviewsQuery, safeErrorMessage } from '../../utils/request'
import type { ReviewProvider } from '../../../types'

export default defineEventHandler(async (event) => {
  const providerName = event.context.params?.provider as string

  if (!providerName) {
    throw createError({ statusCode: 400, message: 'Provider name is required' })
  }

  const config = useRuntimeConfig()
  const reviewsConfig = config.reviews
  const providerConfig = reviewsConfig.providers[providerName as ReviewProvider]

  if (!providerConfig) {
    throw createError({
      statusCode: 404,
      message: `Provider "${providerName}" is not configured. Configure it in nuxt.config reviews.providers.${providerName}`,
    })
  }

  const { options, minRating } = parseReviewsQuery(getQuery(event), reviewsConfig)

  try {
    const result = await loadReviews(
      providerName,
      providerConfig as unknown as Record<string, unknown>,
      options,
      reviewsConfig.moderation,
    )

    return {
      // minRating only hides reviews: the aggregate still covers all of them
      ...buildCollection(result.reviews),
      reviews: minRating ? result.reviews.filter(r => r.rating >= minRating) : result.reviews,
      fetchedAt: result.fetchedAt,
      totalAvailable: result.totalAvailable,
      nextPageToken: result.nextPageToken,
      summaries: result.summaries,
    }
  }
  catch (error: unknown) {
    if (error instanceof RateLimitError) {
      throw createError({ statusCode: 429, message: error.message })
    }
    console.error(`[nuxt-reviews] Provider ${providerName} fetch failed:`, safeErrorMessage(error))
    throw createError({
      statusCode: 502,
      message: `Failed to fetch reviews from ${providerName}`,
    })
  }
})
