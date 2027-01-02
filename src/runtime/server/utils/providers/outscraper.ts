import { $fetch } from 'ofetch'
import type {
  ReviewProviderAdapter,
  FetchReviewsOptions,
  ProviderResult,
  NormalizedReview,
  OutscraperProviderConfig,
} from '../../../types'
import { PROVIDER_TIMEOUT } from './timeout'

interface OutscraperReview {
  author_title: string
  author_id?: string
  author_image?: string
  author_link?: string
  author_reviews_count?: number
  review_text: string
  review_rating: number
  review_timestamp?: number
  review_likes?: number
  review_img_url?: string
  review_link?: string
  owner_answer?: string
  owner_answer_timestamp?: number
}

interface OutscraperResponse {
  id: string
  status: string
  data: Array<Array<OutscraperReview>>
}

/** Outscraper datetimes look like "01/29/2021 04:26:04" (UTC), so build ISO dates from the Unix timestamp */
function toIsoDate(timestamp: number | undefined): string {
  return timestamp ? new Date(timestamp * 1000).toISOString() : ''
}

function normalizeOutscraperReview(review: OutscraperReview, index: number): NormalizedReview {
  return {
    id: `outscraper_${review.author_id || index}_${review.review_timestamp || Date.now()}`,
    provider: 'outscraper',
    rating: review.review_rating,
    text: review.review_text || '',
    author: {
      name: review.author_title,
      avatar: review.author_image,
      url: review.author_link,
      reviewCount: review.author_reviews_count,
    },
    publishedAt: toIsoDate(review.review_timestamp),
    likes: review.review_likes,
    images: review.review_img_url ? [review.review_img_url] : undefined,
    sourceUrl: review.review_link,
    businessResponse: review.owner_answer
      ? {
          text: review.owner_answer,
          publishedAt: toIsoDate(review.owner_answer_timestamp),
        }
      : undefined,
    raw: review as unknown as Record<string, unknown>,
  }
}

export const outscraperProvider: ReviewProviderAdapter = {
  name: 'outscraper',
  sorts: ['newest', 'most_relevant', 'highest_rating', 'lowest_rating'],

  async fetchReviews(
    config: Record<string, unknown>,
    options?: FetchReviewsOptions,
  ): Promise<ProviderResult> {
    const { apiKey, placeId, limit: configLimit, sort } = config as unknown as OutscraperProviderConfig

    if (!apiKey || !placeId) {
      throw new Error('[nuxt-reviews] Outscraper provider requires apiKey and placeId')
    }

    const limit = Math.min(options?.limit || 100, configLimit || Infinity)

    const response = await $fetch<OutscraperResponse>(
      'https://api.app.outscraper.com/maps/reviews-v3',
      {
        timeout: PROVIDER_TIMEOUT,
        headers: {
          'X-API-KEY': apiKey,
        },
        query: {
          query: placeId,
          reviewsLimit: limit,
          language: options?.language || 'en',
          sort: options?.sort || sort || 'newest',
          // Wait for the reviews instead of getting a pending task id
          async: false,
        },
      },
    )

    const rawReviews = response.data?.[0] || []
    const reviews = rawReviews.map(normalizeOutscraperReview)

    return {
      reviews,
    }
  },
}
