import { defineEventHandler, createError } from 'h3'
import { useRuntimeConfig } from '#imports'
import { loadInsights } from '../../utils/load'
import { RateLimitError } from '../../utils/rate-limit'
import { safeErrorMessage } from '../../utils/request'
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
    return await loadInsights(signalshelf, reviewsConfig.moderation)
  }
  catch (error: unknown) {
    if (error instanceof RateLimitError) {
      throw createError({ statusCode: 429, message: error.message })
    }
    console.error('[nuxt-reviews] SignalShelf insights fetch failed:', safeErrorMessage(error))
    throw createError({
      statusCode: 502,
      message: 'Failed to fetch review insights from signalshelf',
    })
  }
})
