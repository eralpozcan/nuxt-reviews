import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'

import { $fetch } from 'ofetch'
import { loadReviews } from '../src/runtime/server/utils/load'
import type { ModerationConfig } from '../src/runtime/types'

vi.mock('ofetch', () => ({ $fetch: vi.fn() }))
vi.mock('#imports', () => ({ useRuntimeConfig: () => ({ reviews: { cache: true, cacheTTL: 60 } }) }))

const storage = vi.hoisted(() => new Map<string, string>())
vi.mock('nitropack/runtime', () => ({
  useStorage: () => ({
    getItem: async (key: string) => JSON.parse(storage.get(key) ?? 'null'),
    setItem: async (key: string, value: unknown) => void storage.set(key, JSON.stringify(value)),
  }),
}))

const mockedFetch = vi.mocked($fetch)
const moderation: ModerationConfig = { enabled: true, provider: 'openai', apiKey: 'k' }
const review = { id: 'a', rating: 5, text: 'Nice' }

const oneSource = { apiKey: 'secret', sources: { googleMaps: { placeId: 'p' } } }
const twoSources = { apiKey: 'secret', sources: { googleMaps: { placeId: 'p' }, trustpilot: { domain: 'd' } } }
const HOUR = 3_600_000

describe('loadReviews caching', () => {
  beforeEach(() => {
    mockedFetch.mockReset()
    storage.clear()
    vi.useFakeTimers({ toFake: ['Date'], now: 1_000_000_000_000 })
    vi.spyOn(console, 'error').mockImplementation(() => {})
    vi.spyOn(console, 'warn').mockImplementation(() => {})
  })
  afterEach(() => {
    vi.useRealTimers()
  })
  const later = (ms: number) => vi.setSystemTime(Date.now() + ms)

  it('caches complete results, shares concurrent loads and keeps API keys out of storage keys', async () => {
    mockedFetch.mockResolvedValue({ reviews: [review] })
    await Promise.all([loadReviews('signalshelf', oneSource, {}, undefined), loadReviews('signalshelf', oneSource, {}, undefined)])
    await loadReviews('signalshelf', oneSource, {}, undefined)
    expect(mockedFetch).toHaveBeenCalledTimes(1)
    expect([...storage.keys()].join()).not.toContain('secret')

    later(61_000)
    await loadReviews('signalshelf', oneSource, {}, undefined)
    expect(mockedFetch).toHaveBeenCalledTimes(2)
  })

  it('does not cache results with failed moderation or a failed source', async () => {
    mockedFetch.mockResolvedValueOnce({ reviews: [review] }).mockRejectedValueOnce(new Error('down'))
    expect((await loadReviews('signalshelf', oneSource, {}, moderation)).reviews).toHaveLength(1)
    mockedFetch.mockResolvedValueOnce({ reviews: [review] }).mockRejectedValueOnce(new Error('down'))
    await loadReviews('signalshelf', twoSources, {}, undefined)
    expect(storage.size).toBe(0)
  })

  it('serves the last result while the provider is down, retries once a minute, gives up after a day', async () => {
    mockedFetch.mockResolvedValueOnce({ reviews: [review] })
    const first = await loadReviews('signalshelf', oneSource, {}, undefined)
    mockedFetch.mockRejectedValue(new Error('down'))

    later(HOUR)
    expect((await loadReviews('signalshelf', oneSource, {}, undefined)).fetchedAt).toBe(first.fetchedAt)
    await loadReviews('signalshelf', oneSource, {}, undefined)
    expect(mockedFetch).toHaveBeenCalledTimes(2)

    later(61_000)
    await loadReviews('signalshelf', oneSource, {}, undefined)
    expect(mockedFetch).toHaveBeenCalledTimes(3)

    later(24 * HOUR)
    await expect(loadReviews('signalshelf', oneSource, {}, undefined)).rejects.toThrow('all configured sources failed')
  })

  it('prefers the last moderated result over an unmoderated one', async () => {
    const scores = { 'hate': 0, 'harassment': 0, 'violence': 0, 'hate/threatening': 0, 'harassment/threatening': 0 }
    mockedFetch.mockResolvedValueOnce({ reviews: [review] }).mockResolvedValueOnce({ results: [{ flagged: false, category_scores: scores }] })
    await loadReviews('signalshelf', oneSource, {}, moderation)

    later(HOUR)
    mockedFetch.mockResolvedValueOnce({ reviews: [{ ...review, text: 'TOXIC' }] }).mockRejectedValueOnce(new Error('down'))
    expect((await loadReviews('signalshelf', oneSource, {}, moderation)).reviews[0]!.text).toBe('Nice')
  })

  it('passes supported sort values only', async () => {
    mockedFetch.mockResolvedValue({})
    const config = { apiKey: 'k', placeId: 'p', sort: 'ratingLow' }
    for (const sort of ['newestFirst', 'made-up', 'made-up-2']) await loadReviews('serpapi', config, { sort }, undefined)
    expect(mockedFetch.mock.calls.map(call => call[1]!.query!.sort_by)).toEqual(['newestFirst', 'ratingLow'])
  })
})
