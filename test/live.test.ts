import { describe, expect, it } from 'vitest'

import { moderateReviews } from '../src/runtime/server/utils/moderation'
import { getProvider } from '../src/runtime/server/utils/providers'

// Real API calls that may be billed. Run with `pnpm test:live`; keys come from the environment or .env,
// see playground/.env.example. Providers without keys are skipped.
const live = !!process.env.LIVE
if (live) {
  try {
    process.loadEnvFile('.env')
  }
  catch { /* no .env file: use the environment */ }
}
const env = process.env
const placeId = env.GOOGLE_PLACE_ID

const providers: Array<[string, Record<string, unknown>, Array<string | undefined>]> = [
  ['google', { apiKey: env.GOOGLE_API_KEY, placeId }, [env.GOOGLE_API_KEY, placeId]],
  ['trustpilot', { apiKey: env.TRUSTPILOT_API_KEY, businessUnitId: env.TRUSTPILOT_BUSINESS_UNIT_ID }, [env.TRUSTPILOT_API_KEY, env.TRUSTPILOT_BUSINESS_UNIT_ID]],
  ['serpapi', { apiKey: env.SERPAPI_API_KEY, placeId }, [env.SERPAPI_API_KEY, placeId]],
  ['outscraper', { apiKey: env.OUTSCRAPER_API_KEY, placeId }, [env.OUTSCRAPER_API_KEY, placeId]],
  ['signalshelf', { apiKey: env.SIGNALSHELF_API_KEY, sources: { googleMaps: { placeId } } }, [env.SIGNALSHELF_API_KEY, placeId]],
  ['bookingcom', { clientId: env.BOOKINGCOM_CLIENT_ID, clientSecret: env.BOOKINGCOM_CLIENT_SECRET, propertyId: env.BOOKINGCOM_PROPERTY_ID }, [env.BOOKINGCOM_CLIENT_ID, env.BOOKINGCOM_CLIENT_SECRET, env.BOOKINGCOM_PROPERTY_ID]],
]

describe('live APIs', () => {
  for (const [name, config, required] of providers) {
    it.skipIf(!live || required.some(value => !value))(`${name} returns normalized reviews`, { timeout: 60_000 }, async () => {
      const { reviews } = await getProvider(name).fetchReviews(config, { limit: 5 })

      expect(reviews.length).toBeGreaterThan(0)
      expect(new Set(reviews.map(r => r.id)).size).toBe(reviews.length)
      for (const review of reviews) {
        expect(review.rating).toBeGreaterThanOrEqual(1)
        expect(review.rating).toBeLessThanOrEqual(5)
        expect(review.author.name).toBeTruthy()
        expect(review.publishedAt).toMatch(/^\d{4}-\d{2}-\d{2}/)
      }
    })
  }

  it.skipIf(!live || !env.OPENAI_API_KEY)('openai moderation scores a review', { timeout: 60_000 }, async () => {
    const [review] = await moderateReviews(
      [{ id: '1', provider: 'mock', rating: 5, text: 'Lovely place', author: { name: 'A' }, publishedAt: '' }],
      { enabled: true, provider: 'openai', apiKey: env.OPENAI_API_KEY!, action: 'flag' },
    )
    expect(review!.moderation?.flagged).toBe(false)
  })
})
