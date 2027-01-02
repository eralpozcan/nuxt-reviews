import { expect, it, vi } from 'vitest'

import { $fetch } from 'ofetch'
import { getProvider } from '../src/runtime/server/utils/providers'

vi.mock('ofetch', () => ({ $fetch: vi.fn() }))

it('outscraper returns ISO dates and respects the configured limit', async () => {
  vi.mocked($fetch).mockResolvedValueOnce({
    data: [[{ author_title: 'A', review_rating: 5, review_timestamp: 1611894364 }]],
  })
  const { reviews } = await getProvider('outscraper').fetchReviews({ apiKey: 'k', placeId: 'p', limit: 20 }, { limit: 50 })

  expect(reviews[0]!.publishedAt).toBe('2021-01-29T04:26:04.000Z')
  expect(vi.mocked($fetch).mock.calls[0]![1]!.query).toMatchObject({ reviewsLimit: 20, async: false })
})
