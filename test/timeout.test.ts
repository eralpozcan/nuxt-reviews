import { describe, it, expect, vi } from 'vitest'

import { $fetch } from 'ofetch'
import { getProvider } from '../src/runtime/server/utils/providers'

vi.mock('ofetch', () => ({
  $fetch: vi.fn(),
}))

const mockedFetch = vi.mocked($fetch)

describe('provider request timeout', () => {
  it.each([
    ['google', { apiKey: 'k', placeId: 'p' }],
    ['trustpilot', { apiKey: 'k', businessUnitId: 'b' }],
    ['serpapi', { apiKey: 'k', placeId: 'p' }],
    ['outscraper', { apiKey: 'k', placeId: 'p' }],
    ['signalshelf', { apiKey: 'k', sources: { googleMaps: { placeId: 'p' } } }],
    ['bookingcom', { clientId: 'u', clientSecret: 'p', propertyId: '1' }],
  ])('%s sends a timeout with every request', async (name, config) => {
    mockedFetch.mockReset()
    mockedFetch.mockResolvedValue({ reviews: [], jwt: 't' })

    await getProvider(name).fetchReviews(config)

    expect(mockedFetch).toHaveBeenCalledWith(
      expect.any(String),
      expect.objectContaining({ timeout: 15_000 }),
    )
  })
})
