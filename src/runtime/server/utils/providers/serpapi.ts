import { $fetch } from 'ofetch'
import type {
  ReviewProviderAdapter,
  FetchReviewsOptions,
  ProviderResult,
  NormalizedReview,
  SerpApiProviderConfig,
} from '../../../types'
import { PROVIDER_TIMEOUT } from './timeout'

interface SerpApiReview {
  review_id?: string
  user: {
    name: string
    link?: string
    thumbnail?: string
    reviews?: number
  }
  rating: number
  /** Absolute date; `date` is relative text such as "2 weeks ago" */
  iso_date?: string
  snippet?: string
  likes?: number
  images?: Array<{ thumbnail: string }>
  response?: {
    snippet: string
    iso_date?: string
  }
}

interface SerpApiResponse {
  place_info?: {
    title: string
    rating: number
    reviews: number
  }
  /** Missing when the place has no reviews */
  reviews?: SerpApiReview[]
  serpapi_pagination?: {
    next_page_token?: string
    next?: string
  }
}

function normalizeSerpApiReview(review: SerpApiReview, index: number): NormalizedReview {
  return {
    id: `serpapi_${review.review_id || `${Date.now()}_${index}`}`,
    provider: 'serpapi',
    rating: review.rating,
    text: review.snippet || '',
    author: {
      name: review.user.name,
      avatar: review.user.thumbnail,
      url: review.user.link,
      reviewCount: review.user.reviews,
    },
    publishedAt: review.iso_date || '',
    likes: review.likes,
    images: review.images?.map(img => img.thumbnail),
    businessResponse: review.response
      ? {
          text: review.response.snippet,
          publishedAt: review.response.iso_date || '',
        }
      : undefined,
    raw: review as unknown as Record<string, unknown>,
  }
}

export const serpapiProvider: ReviewProviderAdapter = {
  name: 'serpapi',
  sorts: ['qualityScore', 'newestFirst', 'ratingHigh', 'ratingLow'],

  async fetchReviews(
    config: Record<string, unknown>,
    options?: FetchReviewsOptions,
  ): Promise<ProviderResult> {
    const { apiKey, placeId, sort } = config as unknown as SerpApiProviderConfig

    if (!apiKey || !placeId) {
      throw new Error('[nuxt-reviews] SerpAPI provider requires apiKey and placeId')
    }

    const limit = options?.limit || 50
    const allReviews: NormalizedReview[] = []
    let nextPageToken = options?.pageToken
    let place: SerpApiResponse['place_info']

    do {
      const query: Record<string, string | number | undefined> = {
        engine: 'google_maps_reviews',
        place_id: placeId,
        api_key: apiKey,
        hl: options?.language,
        sort_by: options?.sort || sort || 'qualityScore',
      }

      if (nextPageToken) {
        query.next_page_token = nextPageToken
        query.num = Math.min(60, limit - allReviews.length)
      }

      const response = await $fetch<SerpApiResponse>(
        'https://serpapi.com/search.json',
        { query, timeout: PROVIDER_TIMEOUT },
      )

      const normalized = (response.reviews || []).map(normalizeSerpApiReview)
      allReviews.push(...normalized)
      place ??= response.place_info

      nextPageToken = response.serpapi_pagination?.next_page_token

      if (!nextPageToken || normalized.length === 0 || allReviews.length >= limit) break
    // eslint-disable-next-line no-constant-condition
    } while (true)

    return {
      // May exceed the limit by part of a page: cut reviews would be skipped by nextPageToken
      reviews: allReviews,
      nextPageToken,
      totalAvailable: place?.reviews,
      summaries: place
        ? [{ provider: 'serpapi', platform: 'google-maps', name: place.title, rating: place.rating, reviewCount: place.reviews }]
        : undefined,
    }
  },
}
