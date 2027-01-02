import { beforeEach, describe, expect, it, vi } from 'vitest'

import { $fetch } from 'ofetch'
import { getProvider } from '../src/runtime/server/utils/providers'

vi.mock('ofetch', () => ({ $fetch: vi.fn() }))

const mockedFetch = vi.mocked($fetch)
const fetchReviews = (clientId: string, limit = 20) =>
  getProvider('bookingcom').fetchReviews({ clientId, clientSecret: 's', propertyId: '1' }, { limit })

// Shape taken from the documented example response
const full = {
  review_id: 'a',
  created_timestamp: '2018-05-13 12:16:33',
  content: { language_code: 'en', headline: 'Canal', positive: 'Great', negative: 'Noisy' },
  reservation_id: 87654321,
  scoring: { review_score: 9.5 },
  reviewer: { name: 'John' },
  reply: { text: 'Thanks!', last_change_timestamp: '2018-05-15 10:23:57' },
}
const empty = { ...full, review_id: 'b', content: null, reviewer: null, reply: undefined }
const page = (reviews: unknown[], cursor?: string) => ({
  errors: [],
  meta: { ruid: 'r', next_page: cursor && `https://evil.example/reviews?from_date=2018-05-01&cursor=${cursor}` },
  data: { reviews },
})

describe('bookingcom provider', () => {
  beforeEach(() => {
    mockedFetch.mockReset()
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })

  it('exchanges the credentials once and sends the token', async () => {
    mockedFetch.mockResolvedValueOnce({ jwt: 'token' }).mockResolvedValue(page([full]))
    await fetchReviews('once')
    await fetchReviews('once')

    expect(mockedFetch).toHaveBeenCalledTimes(3)
    expect(mockedFetch.mock.calls[0]).toMatchObject([
      'https://connectivity-authentication.booking.com/token-based-authentication/exchange',
      { method: 'POST', body: { client_id: 'once', client_secret: 's' } },
    ])
    expect(mockedFetch.mock.calls[2]![1]!.headers).toEqual({ Authorization: 'Bearer token' })
  })

  it('gets a new token after a 401', async () => {
    mockedFetch.mockResolvedValueOnce({ jwt: 'old' }).mockRejectedValueOnce(Object.assign(new Error('401'), { statusCode: 401 }))
    await expect(fetchReviews('expired')).rejects.toThrow('401')

    mockedFetch.mockResolvedValueOnce({ jwt: 'new' }).mockResolvedValueOnce(page([full]))
    await fetchReviews('expired')
    expect(mockedFetch.mock.calls[3]![1]!.headers).toEqual({ Authorization: 'Bearer new' })
  })

  it('normalizes the documented response without leaking the reservation', async () => {
    mockedFetch.mockResolvedValueOnce({ jwt: 't' }).mockResolvedValueOnce(page([full, empty]))
    const { reviews } = await fetchReviews('normalize')

    expect(reviews[0]).toMatchObject({
      rating: 4.8,
      text: 'Great\n\nNoisy',
      publishedAt: '2018-05-13T12:16:33Z',
      businessResponse: { text: 'Thanks!', publishedAt: '2018-05-15T10:23:57Z' },
    })
    expect(reviews[1]).toMatchObject({ text: '', author: { name: 'Anonymous Guest' } })
    expect(JSON.stringify(reviews)).not.toContain('87654321')
  })

  it('follows the cursor on the booking.com host only and stops at an empty page', async () => {
    mockedFetch.mockResolvedValueOnce({ jwt: 't' }).mockResolvedValueOnce(page([full], 'c1')).mockResolvedValueOnce(page([], 'c2'))
    const { reviews } = await fetchReviews('paging')

    expect(reviews).toHaveLength(1)
    expect(mockedFetch).toHaveBeenCalledTimes(3)
    expect(mockedFetch.mock.calls[2]).toMatchObject([
      'https://supply-xml.booking.com/review-api/properties/1/reviews',
      { query: { cursor: 'c1', limit: 20 } },
    ])
  })
})
