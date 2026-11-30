import { describe, it, expect, vi, beforeEach } from 'vitest'

import { $fetch } from 'ofetch'
import { getProvider } from '../src/runtime/server/utils/providers'
import { decodeCursors, encodeCursors, fetchSignalShelfInsights } from '../src/runtime/server/utils/providers/signalshelf'

vi.mock('ofetch', () => ({
  $fetch: vi.fn(),
}))

const mockedFetch = vi.mocked($fetch)

// Fixtures follow the example responses published at https://signalshelf.dev/docs/web/*
const googleMapsResponse = {
  success: true,
  cursor: 'maps-cursor-2',
  has_more: true,
  reviews: [
    {
      id: 'gm-1',
      date: '2026-09-30T00:19:07.914Z',
      text: 'Great experience!',
      likes: 2,
      author: 'Jane Doe',
      photos: ['https://example.com/p1.jpg'],
      rating: 5,
      date_text: 'a month ago',
      owner_reply: { text: 'Thanks Jane!', date: '2026-10-01T00:00:00.000Z' },
    },
  ],
}

const trustpilotResponse = {
  success: true,
  cursor: null,
  has_more: false,
  reviews: [
    {
      review_id: 'tp-1',
      url: 'https://www.trustpilot.com/reviews/tp-1',
      text: 'Solid product.',
      title: 'Recommended',
      rating: 4,
      language: 'en',
      verified: true,
      created_at: '2026-11-12T11:59:55Z',
      author_name: 'John',
      company_reply: { text: 'Appreciate it', created_at: '2026-11-13T08:00:00Z' },
    },
  ],
}

const googlePlayResponse = {
  success: true,
  cursor: 'play-cursor-2',
  has_more: true,
  reviews: [
    {
      id: 'gp-1',
      text: 'Crashes after update',
      author: { name: 'Ali', avatar_url: 'https://example.com/a.png' },
      rating: 1,
      thumbs_up: 3,
      app_version: '2.26.44.90',
      published_at: '2026-11-12T16:27:45.000Z',
      developer_reply: null,
    },
  ],
}

const appStoreResponse = {
  success: true,
  cursor: '2',
  has_more: true,
  reviews: [
    {
      id: 'as-1',
      text: 'Love it',
      title: 'Great',
      author: { name: 'Ayşe' },
      rating: 5,
      vote_sum: 1,
      vote_count: 1,
      app_version: '455.0.0',
      published_at: '2026-11-12T11:34:19.000Z',
    },
  ],
}

const tripadvisorResponse = {
  success: true,
  cursor: null,
  has_more: false,
  location: {
    url: 'https://www.tripadvisor.com/Hotel_Review-g60763-d93437-Reviews-Hotel_Edison.html',
    name: 'Hotel Edison Times Square',
    type: 'hotel',
    geo_id: '60763',
    rating: 3.9,
    ranking: { position: 120, total: 500 },
    location_id: '93437',
    review_count: 18859,
  },
  reviews: [
    { review_id: 'ta-1', url: 'https://www.tripadvisor.com/ShowUserReviews-ta-1', snippet: 'Great location...', truncated: true },
    { review_id: 'ta-2', url: 'https://www.tripadvisor.com/ShowUserReviews-ta-2', snippet: '' },
  ],
}

function routeByPath() {
  mockedFetch.mockImplementation((async (path: string) => {
    if (path === '/v1/google-maps/reviews') return googleMapsResponse
    if (path === '/v1/trustpilot/reviews') return trustpilotResponse
    if (path === '/v1/google-play/reviews') return googlePlayResponse
    if (path === '/v1/app-store/reviews') return appStoreResponse
    if (path === '/v1/tripadvisor/reviews') return tripadvisorResponse
    throw new Error(`unexpected path ${path}`)
  }) as unknown as typeof $fetch)
}

describe('signalshelf provider', () => {
  const provider = getProvider('signalshelf')

  beforeEach(() => {
    mockedFetch.mockReset()
  })

  it('throws when apiKey is missing', async () => {
    await expect(
      provider.fetchReviews({ sources: { googleMaps: { placeId: 'ChIJ123' } } }),
    ).rejects.toThrow('apiKey and at least one entry in sources')
  })

  it('throws when no source is configured', async () => {
    await expect(
      provider.fetchReviews({ apiKey: 'k', sources: {} }),
    ).rejects.toThrow('apiKey and at least one entry in sources')
  })

  it('throws when googleMaps source has neither placeId nor url', async () => {
    await expect(
      provider.fetchReviews({ apiKey: 'k', sources: { googleMaps: {} } }),
    ).rejects.toThrow('placeId or url')
  })

  it('fetches google maps reviews with the api key header and normalizes them', async () => {
    routeByPath()

    const result = await provider.fetchReviews(
      { apiKey: 'ss_live_test', sources: { googleMaps: { placeId: 'ChIJ123', sort: 'newest' } } },
      { limit: 20, language: 'tr' },
    )

    expect(mockedFetch).toHaveBeenCalledWith('/v1/google-maps/reviews', expect.objectContaining({
      baseURL: 'https://signalshelf.dev',
      headers: { 'x-api-key': 'ss_live_test' },
      query: expect.objectContaining({
        place_id: 'ChIJ123',
        limit: 20,
        sort: 'newest',
        language: 'tr',
        freshness: '24h',
      }),
    }))

    const review = result.reviews[0]!
    expect(review.id).toBe('signalshelf_google-maps_gm-1')
    expect(review.provider).toBe('signalshelf')
    expect(review.platform).toBe('google-maps')
    expect(review.rating).toBe(5)
    expect(review.author.name).toBe('Jane Doe')
    expect(review.publishedAt).toBe('2026-09-30T00:19:07.914Z')
    expect(review.images).toEqual(['https://example.com/p1.jpg'])
    expect(review.businessResponse).toEqual({ text: 'Thanks Jane!', publishedAt: '2026-10-01T00:00:00.000Z' })
  })

  it('caps limit at 100 per call', async () => {
    routeByPath()

    await provider.fetchReviews(
      { apiKey: 'k', sources: { googleMaps: { placeId: 'ChIJ123' } } },
      { limit: 500 },
    )

    expect(mockedFetch).toHaveBeenCalledWith('/v1/google-maps/reviews', expect.objectContaining({
      query: expect.objectContaining({ limit: 100 }),
    }))
  })

  it('merges reviews from all configured sources', async () => {
    routeByPath()

    const result = await provider.fetchReviews({
      apiKey: 'k',
      sources: {
        googleMaps: { placeId: 'ChIJ123' },
        trustpilot: { domain: 'www.example.com' },
        googlePlay: { appId: 'com.example.app' },
        appStore: { appId: '389801252', country: 'tr' },
      },
    })

    expect(mockedFetch).toHaveBeenCalledTimes(4)
    expect(result.reviews.map(r => r.platform)).toEqual(['google-maps', 'trustpilot', 'google-play', 'app-store'])
    expect(result.reviews.every(r => r.provider === 'signalshelf')).toBe(true)

    const tp = result.reviews[1]!
    expect(tp.title).toBe('Recommended')
    expect(tp.isVerified).toBe(true)
    expect(tp.language).toBe('en')
    expect(tp.businessResponse?.text).toBe('Appreciate it')

    const gp = result.reviews[2]!
    expect(gp.author).toEqual({ name: 'Ali', avatar: 'https://example.com/a.png', url: undefined, reviewCount: undefined })
    expect(gp.likes).toBe(3)
    expect(gp.businessResponse).toBeUndefined()

    const as = result.reviews[3]!
    expect(as.title).toBe('Great')
    expect(as.author.name).toBe('Ayşe')
  })

  it('returns a combined page token and fetches only sources that have more pages', async () => {
    routeByPath()

    const first = await provider.fetchReviews({
      apiKey: 'k',
      sources: {
        googleMaps: { placeId: 'ChIJ123' },
        trustpilot: { domain: 'www.example.com' },
      },
    })

    expect(first.nextPageToken).toBeDefined()
    expect(decodeCursors(first.nextPageToken!)).toEqual({ googleMaps: 'maps-cursor-2' })

    mockedFetch.mockClear()

    await provider.fetchReviews(
      {
        apiKey: 'k',
        sources: {
          googleMaps: { placeId: 'ChIJ123' },
          trustpilot: { domain: 'www.example.com' },
        },
      },
      { pageToken: first.nextPageToken },
    )

    expect(mockedFetch).toHaveBeenCalledTimes(1)
    expect(mockedFetch).toHaveBeenCalledWith('/v1/google-maps/reviews', expect.objectContaining({
      query: expect.objectContaining({ cursor: 'maps-cursor-2' }),
    }))
  })

  it('keeps successful sources when one source fails', async () => {
    mockedFetch.mockImplementation((async (path: string) => {
      if (path === '/v1/trustpilot/reviews') {
        throw Object.assign(new Error('503'), { data: { error: { code: 'SOURCE_ACCESS_RESTRICTED' } } })
      }
      return googleMapsResponse
    }) as unknown as typeof $fetch)
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    const result = await provider.fetchReviews({
      apiKey: 'k',
      sources: {
        googleMaps: { placeId: 'ChIJ123' },
        trustpilot: { domain: 'www.example.com' },
      },
    })

    expect(result.reviews).toHaveLength(1)
    expect(result.reviews[0]!.platform).toBe('google-maps')
    expect(warn).toHaveBeenCalledWith(expect.stringContaining('trustpilot'), 'SOURCE_ACCESS_RESTRICTED')
    warn.mockRestore()
  })

  it('throws when every source fails', async () => {
    mockedFetch.mockRejectedValue(new Error('upstream down'))
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {})

    await expect(
      provider.fetchReviews({ apiKey: 'k', sources: { googleMaps: { placeId: 'ChIJ123' } } }),
    ).rejects.toThrow('all configured sources failed')
    warn.mockRestore()
  })

  it('respects a custom baseUrl and freshness', async () => {
    routeByPath()

    await provider.fetchReviews({
      apiKey: 'k',
      baseUrl: 'http://127.0.0.1:4310',
      freshness: '7d',
      sources: { googlePlay: { appId: 'com.example.app' } },
    })

    expect(mockedFetch).toHaveBeenCalledWith('/v1/google-play/reviews', expect.objectContaining({
      baseURL: 'http://127.0.0.1:4310',
      query: expect.objectContaining({ freshness: '7d', app_id: 'com.example.app' }),
    }))
  })

  it('rejects a malformed page token', async () => {
    await expect(
      provider.fetchReviews(
        { apiKey: 'k', sources: { googleMaps: { placeId: 'ChIJ123' } } },
        { pageToken: '%%%not-base64' },
      ),
    ).rejects.toThrow('invalid pageToken')
  })

  it('round-trips cursor tokens', () => {
    expect(encodeCursors({})).toBeUndefined()
    const token = encodeCursors({ googlePlay: 'abc', appStore: '3' })!
    expect(decodeCursors(token)).toEqual({ googlePlay: 'abc', appStore: '3' })
  })

  it('exposes tripadvisor as a platform summary without adding reviews', async () => {
    routeByPath()

    const result = await provider.fetchReviews({
      apiKey: 'k',
      sources: {
        googleMaps: { placeId: 'ChIJ123' },
        tripadvisor: { locationId: '93437', lang: 'tr_TR' },
      },
    })

    expect(mockedFetch).toHaveBeenCalledWith('/v1/tripadvisor/reviews', expect.objectContaining({
      query: expect.objectContaining({ location_id: '93437', lang: 'tr_TR' }),
    }))
    expect(result.reviews.every(r => r.platform !== 'tripadvisor')).toBe(true)
    expect(result.summaries).toHaveLength(1)

    const summary = result.summaries![0]!
    expect(summary.platform).toBe('tripadvisor')
    expect(summary.provider).toBe('signalshelf')
    expect(summary.name).toBe('Hotel Edison Times Square')
    expect(summary.rating).toBe(3.9)
    expect(summary.reviewCount).toBe(18859)
    expect(summary.ranking).toEqual({ position: 120, total: 500 })
    expect(summary.snippets).toEqual([
      { id: 'ta-1', text: 'Great location...', url: 'https://www.tripadvisor.com/ShowUserReviews-ta-1', truncated: true },
    ])
  })

  it('works with tripadvisor as the only source', async () => {
    routeByPath()

    const result = await provider.fetchReviews({
      apiKey: 'k',
      sources: { tripadvisor: { url: 'https://www.tripadvisor.com/Hotel_Review-g1-d2-Reviews.html' } },
    })

    expect(result.reviews).toEqual([])
    expect(result.summaries).toHaveLength(1)
    expect(result.nextPageToken).toBeUndefined()
  })

  it('throws when tripadvisor source has neither url nor locationId', async () => {
    await expect(
      provider.fetchReviews({ apiKey: 'k', sources: { tripadvisor: {} } }),
    ).rejects.toThrow('url or locationId')
  })

  it('omits summaries when no summary source is configured', async () => {
    routeByPath()

    const result = await provider.fetchReviews({ apiKey: 'k', sources: { googleMaps: { placeId: 'ChIJ123' } } })

    expect(result.summaries).toBeUndefined()
  })
})

describe('signalshelf insights', () => {
  beforeEach(() => {
    mockedFetch.mockReset()
  })

  it('maps configured sources to intelligence query params', async () => {
    mockedFetch.mockResolvedValueOnce({ summary: {}, reviews: [] })

    await fetchSignalShelfInsights({
      apiKey: 'k',
      sources: {
        googleMaps: { placeId: 'ChIJ123' },
        trustpilot: { domain: 'example.com' },
        tripadvisor: { url: 'https://www.tripadvisor.com/Hotel_Review-g1-d2-Reviews.html' },
        appStore: { appId: '389801252' },
        googlePlay: { appId: 'com.example.app' },
      },
    })

    expect(mockedFetch).toHaveBeenCalledWith('/v1/reviews/intelligence', expect.objectContaining({
      headers: { 'x-api-key': 'k' },
      query: {
        place_id: 'ChIJ123',
        trustpilot: 'example.com',
        tripadvisor_url: 'https://www.tripadvisor.com/Hotel_Review-g1-d2-Reviews.html',
        app_store_id: '389801252',
        play_app_id: 'com.example.app',
        freshness: '24h',
      },
    }))
  })

  it('normalizes the summary and reviews', async () => {
    mockedFetch.mockResolvedValueOnce({
      sources: { google_maps: { ok: true }, trustpilot: { ok: true } },
      summary: {
        reviews_analyzed: 45,
        average_rating: 4.38,
        rating_distribution: { 5: 30, 4: 8, 3: 3, 2: 2, 1: 2 },
        trend: { last_30_days: 4.5, earlier: 4.3 },
        aspects: { service: { positive: 10, negative: 2 } },
        highlights: ['Friendly staff', { text: 'Great breakfast', topic: 'food' }, { score: 1 }],
        latest_negative: [{ source: 'google_maps', rating: 1, text: 'Slow', author: 'Ali' }, { rating: 2 }],
      },
      reviews: [
        { source: 'google_maps', rating: 5, text: 'Great', date: '2026-11-01T00:00:00Z', author: 'Jane', url: 'https://maps.google.com/r1' },
        { source: 'trustpilot', rating: 2, title: 'Meh', text: 'Slow', date: '2026-11-02T00:00:00Z', author: { name: 'John' } },
        { source: 'tripadvisor', text: 'No rating snippet' },
      ],
    })

    const insights = await fetchSignalShelfInsights({ apiKey: 'k', sources: { googleMaps: { placeId: 'ChIJ123' } } })

    expect(insights.provider).toBe('signalshelf')
    expect(insights.reviewsAnalyzed).toBe(45)
    expect(insights.averageRating).toBe(4.38)
    expect(insights.ratingDistribution).toEqual({ 5: 30, 4: 8, 3: 3, 2: 2, 1: 2 })
    expect(insights.trend).toEqual({ last_30_days: 4.5, earlier: 4.3 })
    expect(insights.aspects).toEqual({ service: { positive: 10, negative: 2 } })
    expect(insights.highlights).toEqual([
      { text: 'Friendly staff', raw: 'Friendly staff' },
      { text: 'Great breakfast', raw: { text: 'Great breakfast', topic: 'food' } },
      { text: '', raw: { score: 1 } },
    ])
    // Latest negatives are normalized; entries without text are dropped
    expect(insights.latestNegative).toHaveLength(1)
    expect(insights.latestNegative[0]!.id).toBe('signalshelf_negative_google_maps_0')
    expect(insights.latestNegative[0]!.platform).toBe('google-maps')
    expect(insights.latestNegative[0]!.rating).toBe(1)
    expect(insights.latestNegative[0]!.author.name).toBe('Ali')
    expect(insights.sources).toEqual({ google_maps: { ok: true }, trustpilot: { ok: true } })

    // Reviews without a numeric rating are dropped
    expect(insights.reviews).toHaveLength(2)
    expect(insights.reviews[0]!.id).toBe('signalshelf_insights_google_maps_0')
    expect(insights.reviews[0]!.platform).toBe('google-maps')
    expect(insights.reviews[0]!.author.name).toBe('Jane')
    expect(insights.reviews[0]!.sourceUrl).toBe('https://maps.google.com/r1')
    expect(insights.reviews[1]!.platform).toBe('trustpilot')
    expect(insights.reviews[1]!.author.name).toBe('John')
    expect(insights.reviews[1]!.title).toBe('Meh')
  })

  it('falls back to empty values when the summary is missing', async () => {
    mockedFetch.mockResolvedValueOnce({})

    const insights = await fetchSignalShelfInsights({ apiKey: 'k', sources: { appStore: { appId: '1' } } })

    expect(insights.reviewsAnalyzed).toBe(0)
    expect(insights.averageRating).toBe(0)
    expect(insights.highlights).toEqual([])
    expect(insights.reviews).toEqual([])
  })

  it('throws when no source can be mapped to the intelligence endpoint', async () => {
    await expect(
      fetchSignalShelfInsights({ apiKey: 'k', sources: { googleMaps: { url: 'https://maps.app.goo.gl/x' } } }),
    ).rejects.toThrow('SignalShelf insights need at least one of')
    expect(mockedFetch).not.toHaveBeenCalled()
  })

  it('throws when apiKey is missing', async () => {
    await expect(
      fetchSignalShelfInsights({ apiKey: '', sources: { googleMaps: { placeId: 'ChIJ123' } } }),
    ).rejects.toThrow('apiKey and at least one entry in sources')
  })
})
