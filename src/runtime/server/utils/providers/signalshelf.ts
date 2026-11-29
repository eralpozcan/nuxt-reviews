import { $fetch } from 'ofetch'
import type {
  ReviewProviderAdapter,
  FetchReviewsOptions,
  ProviderResult,
  NormalizedReview,
  SignalShelfPlatform,
  SignalShelfProviderConfig,
} from '../../../types'

// SignalShelf (https://signalshelf.dev) — one API key, several review platforms.
// Docs: https://signalshelf.dev/docs/coverage · OpenAPI: https://signalshelf.dev/api/openapi.json

const DEFAULT_BASE_URL = 'https://signalshelf.dev'
const MAX_PER_CALL = 100

type SourceKey = keyof SignalShelfProviderConfig['sources']

/** Per-source cursors, serialized into the single `nextPageToken` the module exposes */
type CursorMap = Partial<Record<SourceKey, string>>

interface SignalShelfAuthor {
  name?: string
  avatar_url?: string
  photo_url?: string
  url?: string
  profile_url?: string
  review_count?: number
}

/** Owner/developer replies are documented loosely; accept a string or an object */
type SignalShelfReply = string | { text?: string, date?: string, published_at?: string, created_at?: string } | null

interface GoogleMapsReview {
  id?: string
  date?: string
  text?: string
  likes?: number
  author?: string | SignalShelfAuthor
  photos?: Array<string | { url?: string }>
  rating: number
  date_text?: string
  owner_reply?: SignalShelfReply
}

interface TrustpilotReview {
  review_id?: string
  url?: string
  text?: string
  title?: string
  rating: number
  language?: string
  verified?: boolean
  created_at?: string
  author_name?: string
  company_reply?: { text?: string, created_at?: string } | null
}

interface GooglePlayReview {
  id?: string
  text?: string
  author?: SignalShelfAuthor
  rating: number
  thumbs_up?: number
  published_at?: string
  developer_reply?: SignalShelfReply
}

interface AppStoreReview {
  id?: string
  text?: string
  title?: string
  author?: string | SignalShelfAuthor
  rating: number
  vote_sum?: number
  published_at?: string
}

interface SignalShelfReviewsResponse<T> {
  success?: boolean
  reviews?: T[]
  cursor?: string | null
  has_more?: boolean
}

interface SourceResult {
  reviews: NormalizedReview[]
  cursor?: string
}

function makeId(platform: SignalShelfPlatform, id: string | undefined, index: number): string {
  return `signalshelf_${platform}_${id || index}`
}

function authorName(author: string | SignalShelfAuthor | undefined, fallback?: string): string {
  if (typeof author === 'string') return author
  return author?.name || fallback || 'Anonymous'
}

function authorObject(author: string | SignalShelfAuthor | undefined, fallbackName?: string): NormalizedReview['author'] {
  const obj = typeof author === 'object' && author ? author : undefined
  return {
    name: authorName(author, fallbackName),
    avatar: obj?.avatar_url || obj?.photo_url,
    url: obj?.profile_url || obj?.url,
    reviewCount: obj?.review_count,
  }
}

function normalizeReply(reply: SignalShelfReply | undefined): NormalizedReview['businessResponse'] {
  if (!reply) return undefined
  if (typeof reply === 'string') return { text: reply, publishedAt: '' }
  if (!reply.text) return undefined
  return { text: reply.text, publishedAt: reply.published_at || reply.created_at || reply.date || '' }
}

export function normalizeGoogleMapsReview(review: GoogleMapsReview, index: number): NormalizedReview {
  const images = (review.photos || [])
    .map(p => (typeof p === 'string' ? p : p?.url))
    .filter((u): u is string => !!u)

  return {
    id: makeId('google-maps', review.id, index),
    provider: 'signalshelf',
    platform: 'google-maps',
    rating: review.rating,
    text: review.text || '',
    author: authorObject(review.author),
    publishedAt: review.date || '',
    likes: review.likes,
    images: images.length ? images : undefined,
    businessResponse: normalizeReply(review.owner_reply),
    raw: review as unknown as Record<string, unknown>,
  }
}

export function normalizeTrustpilotReview(review: TrustpilotReview, index: number): NormalizedReview {
  return {
    id: makeId('trustpilot', review.review_id, index),
    provider: 'signalshelf',
    platform: 'trustpilot',
    rating: review.rating,
    text: review.text || '',
    title: review.title,
    author: { name: review.author_name || 'Anonymous' },
    publishedAt: review.created_at || '',
    language: review.language,
    isVerified: review.verified,
    sourceUrl: review.url,
    businessResponse: review.company_reply?.text
      ? { text: review.company_reply.text, publishedAt: review.company_reply.created_at || '' }
      : undefined,
    raw: review as unknown as Record<string, unknown>,
  }
}

export function normalizeGooglePlayReview(review: GooglePlayReview, index: number): NormalizedReview {
  return {
    id: makeId('google-play', review.id, index),
    provider: 'signalshelf',
    platform: 'google-play',
    rating: review.rating,
    text: review.text || '',
    author: authorObject(review.author),
    publishedAt: review.published_at || '',
    likes: review.thumbs_up,
    businessResponse: normalizeReply(review.developer_reply),
    raw: review as unknown as Record<string, unknown>,
  }
}

export function normalizeAppStoreReview(review: AppStoreReview, index: number): NormalizedReview {
  return {
    id: makeId('app-store', review.id, index),
    provider: 'signalshelf',
    platform: 'app-store',
    rating: review.rating,
    text: review.text || '',
    title: review.title,
    author: authorObject(review.author),
    publishedAt: review.published_at || '',
    likes: review.vote_sum,
    raw: review as unknown as Record<string, unknown>,
  }
}

export function encodeCursors(cursors: CursorMap): string | undefined {
  if (Object.keys(cursors).length === 0) return undefined
  return btoa(JSON.stringify(cursors))
}

export function decodeCursors(token: string): CursorMap {
  try {
    const parsed = JSON.parse(atob(token))
    return parsed && typeof parsed === 'object' ? parsed as CursorMap : {}
  }
  catch {
    throw new Error('[nuxt-reviews] SignalShelf provider received an invalid pageToken')
  }
}

function clampLimit(limit: number): number {
  return Math.min(MAX_PER_CALL, Math.max(1, limit))
}

export const signalshelfProvider: ReviewProviderAdapter = {
  name: 'signalshelf',

  async fetchReviews(
    config: Record<string, unknown>,
    options?: FetchReviewsOptions,
  ): Promise<ProviderResult> {
    const { apiKey, baseUrl, freshness, sources } = config as unknown as SignalShelfProviderConfig

    if (!apiKey || !sources || Object.values(sources).every(s => !s)) {
      throw new Error('[nuxt-reviews] SignalShelf provider requires apiKey and at least one entry in sources')
    }

    const limit = clampLimit(options?.limit || 50)
    const language = options?.language
    const cursors = options?.pageToken ? decodeCursors(options.pageToken) : undefined

    const request = <T>(path: string, query: Record<string, string | number | undefined>) =>
      $fetch<SignalShelfReviewsResponse<T>>(path, {
        baseURL: baseUrl || DEFAULT_BASE_URL,
        headers: { 'x-api-key': apiKey },
        query: { ...query, freshness: freshness || '24h' },
      })

    // On a follow-up page, only fetch the sources that still have a cursor
    const shouldFetch = (key: SourceKey) => !!sources[key] && (!cursors || !!cursors[key])

    const tasks: Array<{ key: SourceKey, run: () => Promise<SourceResult> }> = []

    if (shouldFetch('googleMaps')) {
      const src = sources.googleMaps!
      if (!src.placeId && !src.url) {
        throw new Error('[nuxt-reviews] SignalShelf googleMaps source requires placeId or url')
      }
      tasks.push({
        key: 'googleMaps',
        run: async () => {
          const res = await request<GoogleMapsReview>('/v1/google-maps/reviews', {
            place_id: src.placeId,
            url: src.placeId ? undefined : src.url,
            limit,
            sort: src.sort,
            region: src.region,
            language,
            cursor: cursors?.googleMaps,
          })
          return {
            reviews: (res.reviews || []).map(normalizeGoogleMapsReview),
            cursor: res.has_more && res.cursor ? res.cursor : undefined,
          }
        },
      })
    }

    if (shouldFetch('trustpilot')) {
      const src = sources.trustpilot!
      if (!src.domain && !src.businessUnitId) {
        throw new Error('[nuxt-reviews] SignalShelf trustpilot source requires domain or businessUnitId')
      }
      tasks.push({
        key: 'trustpilot',
        run: async () => {
          // Trustpilot via SignalShelf returns the latest ≤100 reviews and has no pagination
          const res = await request<TrustpilotReview>('/v1/trustpilot/reviews', {
            query: src.businessUnitId ? undefined : src.domain,
            business_unit_id: src.businessUnitId,
            limit,
            locale: src.locale,
            languages: language,
          })
          return { reviews: (res.reviews || []).map(normalizeTrustpilotReview) }
        },
      })
    }

    if (shouldFetch('googlePlay')) {
      const src = sources.googlePlay!
      if (!src.appId) {
        throw new Error('[nuxt-reviews] SignalShelf googlePlay source requires appId')
      }
      tasks.push({
        key: 'googlePlay',
        run: async () => {
          const res = await request<GooglePlayReview>('/v1/google-play/reviews', {
            app_id: src.appId,
            limit,
            sort: src.sort,
            region: src.region,
            language,
            cursor: cursors?.googlePlay,
          })
          return {
            reviews: (res.reviews || []).map(normalizeGooglePlayReview),
            cursor: res.has_more && res.cursor ? res.cursor : undefined,
          }
        },
      })
    }

    if (shouldFetch('appStore')) {
      const src = sources.appStore!
      if (!src.appId) {
        throw new Error('[nuxt-reviews] SignalShelf appStore source requires appId')
      }
      tasks.push({
        key: 'appStore',
        run: async () => {
          // App Store pages are fixed at 50 reviews; slice to the requested limit
          const res = await request<AppStoreReview>('/v1/app-store/reviews', {
            app_id: src.appId,
            country: src.country,
            sort: src.sort,
            cursor: cursors?.appStore,
          })
          return {
            reviews: (res.reviews || []).slice(0, limit).map(normalizeAppStoreReview),
            cursor: res.has_more && res.cursor ? res.cursor : undefined,
          }
        },
      })
    }

    // One failing platform must not hide the others
    const settled = await Promise.allSettled(tasks.map(t => t.run()))

    const reviews: NormalizedReview[] = []
    const nextCursors: CursorMap = {}
    let failures = 0

    for (const [i, result] of settled.entries()) {
      const key = tasks[i]!.key
      if (result.status === 'fulfilled') {
        reviews.push(...result.value.reviews)
        if (result.value.cursor) nextCursors[key] = result.value.cursor
      }
      else {
        failures++
        const reason = result.reason as { data?: { error?: { code?: string } }, message?: string }
        console.warn(
          `[nuxt-reviews] SignalShelf ${key} fetch failed:`,
          reason?.data?.error?.code || reason?.message,
        )
      }
    }

    if (tasks.length > 0 && failures === tasks.length) {
      throw new Error('[nuxt-reviews] SignalShelf: all configured sources failed')
    }

    return {
      reviews,
      nextPageToken: encodeCursors(nextCursors),
    }
  },
}
