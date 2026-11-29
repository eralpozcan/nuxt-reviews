import { defineEventHandler, readBody, createError } from 'h3'
import { $fetch } from 'ofetch'
import { signalshelfProvider } from '../../../src/runtime/server/utils/providers/signalshelf'
import { buildCollection } from '../../../src/runtime/server/utils/aggregate'
import type { SignalShelfProviderConfig } from '../../../src/runtime/types'

interface TestRequest {
  provider: 'google' | 'trustpilot' | 'signalshelf'
  apiKey: string
  placeId?: string
  businessUnitId?: string
  trustpilotDomain?: string
  playAppId?: string
  appStoreId?: string
}

export default defineEventHandler(async (event) => {
  const body = await readBody<TestRequest>(event)

  if (!body.provider || !body.apiKey) {
    throw createError({ statusCode: 400, message: 'provider and apiKey are required' })
  }

  if (body.provider === 'google') {
    if (!body.placeId) {
      throw createError({ statusCode: 400, message: 'placeId is required for Google provider' })
    }

    const response = await $fetch(
      `https://places.googleapis.com/v1/places/${body.placeId}`,
      {
        headers: {
          'X-Goog-Api-Key': body.apiKey,
          'X-Goog-FieldMask': 'reviews,rating,userRatingCount'
        }
      }
    )

    return response
  }

  if (body.provider === 'trustpilot') {
    if (!body.businessUnitId) {
      throw createError({ statusCode: 400, message: 'businessUnitId is required for Trustpilot provider' })
    }

    const response = await $fetch(
      `https://api.trustpilot.com/v1/business-units/${body.businessUnitId}/reviews`,
      {
        headers: { apikey: body.apiKey },
        query: { perPage: 20 }
      }
    )

    return response
  }

  if (body.provider === 'signalshelf') {
    const sources: SignalShelfProviderConfig['sources'] = {}
    if (body.placeId) sources.googleMaps = { placeId: body.placeId }
    if (body.trustpilotDomain) sources.trustpilot = { domain: body.trustpilotDomain }
    if (body.playAppId) sources.googlePlay = { appId: body.playAppId }
    if (body.appStoreId) sources.appStore = { appId: body.appStoreId }

    if (Object.keys(sources).length === 0) {
      throw createError({ statusCode: 400, message: 'At least one SignalShelf source is required' })
    }

    // Uses the module's own adapter, so the playground shows exactly what the module returns
    const result = await signalshelfProvider.fetchReviews(
      { apiKey: body.apiKey, sources } as unknown as Record<string, unknown>,
      { limit: 20 }
    )

    return { ...buildCollection(result.reviews), nextPageToken: result.nextPageToken }
  }

  throw createError({ statusCode: 400, message: `Unsupported provider: ${body.provider}` })
})
