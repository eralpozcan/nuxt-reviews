import { beforeEach, describe, expect, it, vi } from 'vitest'

import { $fetch } from 'ofetch'
import { getProvider } from '../src/runtime/server/utils/providers'
import { safeErrorMessage } from '../src/runtime/server/utils/request'

vi.mock('ofetch', () => ({ $fetch: vi.fn() }))

const mockedFetch = vi.mocked($fetch)
const config = { apiKey: 'k', placeId: 'p' }
const page = (count: number, token?: string) => ({
  place_info: { title: 'Hotel', rating: 4.2, reviews: 1200 },
  reviews: Array.from({ length: count }, () => ({
    user: { name: 'A' }, rating: 5, date: '2 weeks ago', iso_date: '2026-12-01T00:00:00Z',
  })),
  serpapi_pagination: { next_page_token: token },
})
const queryOf = (call: number) => mockedFetch.mock.calls[call]![1]!.query

describe('serpapi provider', () => {
  const provider = getProvider('serpapi')
  beforeEach(() => mockedFetch.mockReset())

  it('uses absolute dates and the platform rating', async () => {
    mockedFetch.mockResolvedValueOnce(page(1))
    const result = await provider.fetchReviews(config)

    expect(result.reviews[0]).toMatchObject({ publishedAt: '2026-12-01T00:00:00Z', text: '' })
    expect(result.summaries).toMatchObject([{ rating: 4.2, reviewCount: 1200 }])
  })

  it('asks only for the missing reviews and never drops any', async () => {
    mockedFetch.mockResolvedValueOnce(page(8, 't1')).mockResolvedValueOnce(page(2, 't2'))
    const result = await provider.fetchReviews(config, { limit: 10 })

    expect(queryOf(1)).toMatchObject({ next_page_token: 't1', num: 2 })
    expect(result.reviews).toHaveLength(10)
    expect(result.nextPageToken).toBe('t2')

    mockedFetch.mockResolvedValueOnce(page(8, 't1'))
    expect((await provider.fetchReviews(config, { limit: 5 })).reviews).toHaveLength(8)
  })

  it('returns an empty list for a place without reviews', async () => {
    mockedFetch.mockResolvedValueOnce({})
    expect((await provider.fetchReviews(config)).reviews).toEqual([])
  })
})

it('masks API keys in logged messages', () => {
  expect(safeErrorMessage(new Error('[GET] "https://x.y/s?engine=g&api_key=SECRET&hl=en": 401')))
    .toBe('[GET] "https://x.y/s?engine=g&api_key=***&hl=en": 401')
})
