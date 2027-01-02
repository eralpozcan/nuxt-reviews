import { createServer } from 'node:http'
import type { AddressInfo } from 'node:net'
import { fileURLToPath } from 'node:url'
import { afterAll, describe, expect, it } from 'vitest'
import { $fetch, fetch, setup } from '@nuxt/test-utils/e2e'
import type { ReviewCollection } from '../src/runtime/types'

// Stand-in for SignalShelf: counts calls, Trustpilot always fails
const calls: URL[] = []
let apiKey: unknown
const upstream = createServer((req, res) => {
  const url = new URL(req.url!, 'http://localhost')
  calls.push(url)
  apiKey = req.headers['x-api-key']
  res.statusCode = url.pathname.includes('trustpilot') ? 400 : 200
  res.setHeader('content-type', 'application/json')
  res.end(JSON.stringify({ reviews: [{ id: 'a', rating: 5 }, { id: 'b', rating: 1 }] }))
})
await new Promise<void>(resolve => upstream.listen(0, '127.0.0.1', resolve))
afterAll(() => {
  upstream.close()
})

describe('reviews API with cache', async () => {
  await setup({
    rootDir: fileURLToPath(new URL('./fixtures/basic', import.meta.url)),
    env: { NUXT_REVIEWS_PROVIDERS_SIGNALSHELF_API_KEY: 'runtime-key' },
    nuxtConfig: {
      reviews: {
        cache: true,
        defaultLanguage: 'tr',
        languages: ['tr', 'en'],
        rateLimit: 3,
        providers: {
          signalshelf: {
            // As with an unset process.env value at build time
            apiKey: undefined as unknown as string,
            baseUrl: `http://127.0.0.1:${(upstream.address() as AddressInfo).port}`,
            sources: { googleMaps: { placeId: 'p' } },
          },
        },
      },
    },
  })

  const get = (query: string) => $fetch<ReviewCollection>(`/api/_reviews/signalshelf${query}`)

  it('calls the provider once, caps the limit and applies defaultLanguage', async () => {
    calls.length = 0
    const first = await get('?limit=100000')
    const second = await get('')
    // Made-up values fall back to the defaults, so they hit the cache
    await get('?language=xx&sort=junk')

    expect(calls).toHaveLength(1)
    expect(apiKey).toBe('runtime-key')
    expect(calls[0]!.searchParams.get('limit')).toBe('10')
    expect(calls[0]!.searchParams.get('language')).toBe('tr')
    expect(second.fetchedAt).toBe(first.fetchedAt)
  })

  it('keeps the aggregate honest when minRating hides reviews', async () => {
    const result = await get('?minRating=4')

    expect(result.reviews.map(r => r.rating)).toEqual([5])
    expect(result.aggregate).toMatchObject({ average: 3, total: 2 })
  })

  it('rate limits cache misses but keeps serving cached responses', async () => {
    calls.length = 0
    const statuses: number[] = []
    for (const limit of [1, 2, 3, 4, 5]) {
      statuses.push((await fetch(`/api/_reviews/signalshelf?limit=${limit}`)).status)
    }

    // One of the three allowed fetches was used by the first test
    expect(statuses).toEqual([200, 200, 429, 429, 429])
    expect(calls).toHaveLength(2)
    expect((await get('')).reviews).toHaveLength(2)
  })
})
