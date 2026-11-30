import { defineEventHandler, createError } from 'h3'
import { useRuntimeConfig } from '#imports'
import { fetchSignalShelfInsights } from '../../utils/providers/signalshelf'
import { moderateInsights } from '../../utils/moderation'
import type { SignalShelfProviderConfig } from '../../../types'

export default defineEventHandler(async () => {
  const reviewsConfig = useRuntimeConfig().reviews
  const signalshelf = reviewsConfig.providers.signalshelf as SignalShelfProviderConfig | undefined

  if (!signalshelf) {
    throw createError({
      statusCode: 404,
      message: 'Review insights require the signalshelf provider. Configure it in nuxt.config reviews.providers.signalshelf',
    })
  }

  try {
    const insights = await fetchSignalShelfInsights(signalshelf)

    // Same moderation as every other route: reviews, latest negatives and highlights
    return reviewsConfig.moderation?.enabled
      ? await moderateInsights(insights, reviewsConfig.moderation)
      : insights
  }
  catch (error: unknown) {
    console.error('[nuxt-reviews] SignalShelf insights fetch failed:', error)
    throw createError({
      statusCode: 502,
      message: 'Failed to fetch review insights from signalshelf',
    })
  }
})
