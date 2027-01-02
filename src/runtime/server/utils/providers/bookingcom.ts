import { $fetch } from 'ofetch'
import type {
  ReviewProviderAdapter,
  FetchReviewsOptions,
  ProviderResult,
  NormalizedReview,
  BookingcomProviderConfig,
} from '../../../types'
import { PROVIDER_TIMEOUT } from './timeout'

// Docs: https://developers.booking.com/connectivity/docs/review-api/retrieve-reviews
const BASE_URL = 'https://supply-xml.booking.com/review-api'
const TOKEN_URL = 'https://connectivity-authentication.booking.com/token-based-authentication/exchange'
// Tokens expire after one hour and only 30 can be created per hour
const TOKEN_TTL = 50 * 60 * 1000

interface BookingcomContent {
  language_code: string
  headline?: string
  positive?: string
  negative?: string
}

interface BookingcomScoring {
  review_score: number
  clean?: number
  facilities?: number
  location?: number
  services?: number
  staff?: number
  value?: number
  comfort?: number
}

interface BookingcomReply {
  text?: string
  last_change_timestamp?: string
}

interface BookingcomReview {
  review_id: string
  created_timestamp: string
  last_change_timestamp?: string
  content: BookingcomContent | null
  scoring: BookingcomScoring
  reviewer: { name?: string, country?: string } | null
  reply?: BookingcomReply | null
  reservation_id?: number
}

interface BookingcomReviewsResponse {
  data?: { reviews?: BookingcomReview[] }
  meta?: { ruid: string, next_page?: string }
  errors?: unknown[]
}

// Kept in memory only, so the token never reaches a cache storage
const tokens = new Map<string, { jwt: Promise<string>, expires: number }>()

function getToken(clientId: string, clientSecret: string): Promise<string> {
  const known = tokens.get(clientId)
  if (known && Date.now() < known.expires) return known.jwt

  const jwt = $fetch<{ jwt: string }>(TOKEN_URL, {
    method: 'POST',
    timeout: PROVIDER_TIMEOUT,
    body: { client_id: clientId, client_secret: clientSecret },
  }).then(response => response.jwt)
  tokens.set(clientId, { jwt, expires: Date.now() + TOKEN_TTL })
  jwt.catch(() => tokens.delete(clientId))
  return jwt
}

/** "2018-05-13 12:16:33" → ISO 8601. The API doesn't document a time zone, UTC is assumed. */
function toIsoDate(timestamp: string): string {
  return `${timestamp.replace(' ', 'T')}Z`
}

function buildReviewText(content: BookingcomContent | null): string {
  const parts: string[] = []
  if (content?.positive) parts.push(content.positive)
  if (content?.negative) parts.push(content.negative)
  return parts.join('\n\n')
}

function normalizeScore(score: number): number {
  // Booking.com uses 1-10 scale, normalize to 1-5
  return Math.max(1, Math.round((score / 2) * 10) / 10)
}

function normalizeBookingcomReview(review: BookingcomReview): NormalizedReview {
  // `raw` is sent to the browser: a guest's reservation number must not be
  const { reservation_id: _, ...raw } = review
  return {
    id: `bookingcom_${review.review_id}`,
    provider: 'bookingcom',
    rating: normalizeScore(review.scoring.review_score),
    text: buildReviewText(review.content),
    title: review.content?.headline || undefined,
    author: {
      name: review.reviewer?.name || 'Anonymous Guest',
    },
    publishedAt: toIsoDate(review.created_timestamp),
    language: review.content?.language_code,
    isVerified: true, // Booking.com reviews are always from verified guests
    businessResponse: review.reply?.text
      ? {
          text: review.reply.text,
          publishedAt: toIsoDate(review.reply.last_change_timestamp || review.created_timestamp),
        }
      : undefined,
    raw: raw as unknown as Record<string, unknown>,
  }
}

export const bookingcomProvider: ReviewProviderAdapter = {
  name: 'bookingcom',
  sorts: [],

  async fetchReviews(
    config: Record<string, unknown>,
    options?: FetchReviewsOptions,
  ): Promise<ProviderResult> {
    const { clientId, clientSecret, propertyId } = config as unknown as BookingcomProviderConfig

    if (!clientId || !clientSecret || !propertyId) {
      throw new Error('[nuxt-reviews] Booking.com provider requires clientId, clientSecret, and propertyId')
    }

    console.warn('[nuxt-reviews] Booking.com provider is currently in BETA. If you encounter any issues, please report them at https://github.com/eralpozcan/nuxt-reviews/issues')

    const limit = options?.limit || 20
    const jwt = await getToken(clientId, clientSecret)
    const allReviews: NormalizedReview[] = []
    let query: Record<string, string | number> | undefined = { limit: Math.min(limit, 100) }

    while (query && allReviews.length < limit) {
      const response: BookingcomReviewsResponse = await $fetch<BookingcomReviewsResponse>(
        `${BASE_URL}/properties/${propertyId}/reviews`,
        {
          timeout: PROVIDER_TIMEOUT,
          headers: { Authorization: `Bearer ${jwt}` },
          query,
        },
      ).catch((error) => {
        if (error?.statusCode === 401) tokens.delete(clientId)
        throw error
      })

      if (response.errors?.length) {
        throw new Error(`[nuxt-reviews] Booking.com API error: ${JSON.stringify(response.errors)}`)
      }

      const reviews = response.data?.reviews || []
      allReviews.push(...reviews.map(normalizeBookingcomReview))

      // Only take the cursor from next_page, never its host: the token must not leave booking.com.
      // It is also a polling cursor, so it can be present after the last review.
      const nextPage: string | undefined = reviews.length > 0 ? response.meta?.next_page : undefined
      query = nextPage ? { ...query, ...Object.fromEntries(new URL(nextPage).searchParams) } : undefined
    }

    return {
      reviews: allReviews.slice(0, limit),
    }
  },
}
