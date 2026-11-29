import { describe, it, expect, vi, beforeEach } from 'vitest'

import { $fetch } from 'ofetch'
import { getProvider } from '../src/runtime/server/utils/providers'
import { decodeCursors, encodeCursors } from '../src/runtime/server/utils/providers/signalshelf'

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

function routeByPath() {
  mockedFetch.mockImplementation((async (path: string) => {
    if (path === '/v1/google-maps/reviews') return googleMapsResponse
    if (path === '/v1/trustpilot/reviews') return trustpilotResponse
    if (path === '/v1/google-play/reviews') return googlePlayResponse
    if (path === '/v1/app-store/reviews') return appStoreResponse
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
})
