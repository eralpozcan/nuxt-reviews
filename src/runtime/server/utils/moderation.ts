import { $fetch } from 'ofetch'
import type {
  NormalizedReview,
  ModerationConfig,
  ModerationResult,
  ModerationScores,
  PlatformSummary,
  ReviewInsights,
} from '../../types'
import { PROVIDER_TIMEOUT } from './providers/timeout'
import { safeErrorMessage } from './request'

// ============================================================
// OpenAI Moderation API
// ============================================================

interface OpenAIModerationResponse {
  results: Array<{
    flagged: boolean
    category_scores: {
      'hate': number
      'harassment': number
      'self-harm': number
      'sexual': number
      'violence': number
      'hate/threatening': number
      'harassment/threatening': number
    }
  }>
}

async function analyzeWithOpenAI(
  text: string,
  apiKey: string,
): Promise<ModerationResult> {
  const response = await $fetch<OpenAIModerationResponse>(
    'https://api.openai.com/v1/moderations',
    {
      method: 'POST',
      timeout: PROVIDER_TIMEOUT,
      headers: { Authorization: `Bearer ${apiKey}` },
      body: { input: text },
    },
  )

  const result = response.results[0]
  if (!result) {
    throw new Error('[nuxt-reviews] OpenAI moderation returned no results')
  }
  const scores: ModerationScores = {
    toxicity: Math.max(
      result.category_scores.hate,
      result.category_scores.harassment,
    ),
    severeToxicity: Math.max(
      result.category_scores['hate/threatening'],
      result.category_scores['harassment/threatening'],
    ),
    threat: result.category_scores.violence,
  }

  return { flagged: result.flagged, scores, provider: 'openai' }
}

// ============================================================
// Public API
// ============================================================

/**
 * Moderate any list of text-bearing items.
 * - action: 'filter' → removes flagged items from the list
 * - action: 'flag'   → keeps all items but attaches moderation data
 * Items without text are kept untouched.
 * Items whose moderation call fails are kept too; `onFailure` tells the caller not to cache them.
 */
export async function moderateItems<T extends { moderation?: ModerationResult }>(
  items: T[],
  config: ModerationConfig,
  getText: (item: T) => string,
  onFailure?: () => void,
): Promise<T[]> {
  if (!config.enabled) return items
  if (!config.apiKey) {
    console.error('[nuxt-reviews] Moderation is enabled without an API key, reviews are returned unmoderated. Set NUXT_REVIEWS_MODERATION_API_KEY')
    return items
  }

  const threshold = config.toxicityThreshold ?? 0.7
  const action = config.action ?? 'filter'

  // Analyze all items in parallel (batched to avoid rate limits)
  const BATCH_SIZE = 10
  const moderated: T[] = []
  let failures = 0
  let reason: unknown

  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE)

    const results = await Promise.allSettled(
      batch.map((item) => {
        const text = getText(item).trim()
        return text ? analyzeWithOpenAI(text, config.apiKey) : Promise.resolve(null)
      }),
    )

    for (const [j, result] of results.entries()) {
      const item = batch[j]!

      if (result.status === 'rejected' || result.value === null) {
        if (result.status === 'rejected') {
          failures++
          reason = result.reason
        }
        // If moderation fails (or there is no text), keep the item without moderation data
        moderated.push(item)
        continue
      }

      const moderationResult = result.value
      moderationResult.flagged = moderationResult.scores.toxicity >= threshold

      if (action === 'flag') {
        moderated.push({ ...item, moderation: moderationResult })
      }
      else {
        // action === 'filter': only keep non-flagged items
        if (!moderationResult.flagged) {
          moderated.push(item)
        }
      }
    }
  }

  if (failures > 0) {
    console.error(`[nuxt-reviews] Moderation failed for ${failures} of ${items.length} items, returned unmoderated:`, safeErrorMessage(reason))
    onFailure?.()
  }

  return moderated
}

/**
 * Moderate a list of reviews.
 * - action: 'filter' → removes flagged reviews from the list
 * - action: 'flag'   → keeps all reviews but attaches moderation data
 */
export async function moderateReviews(
  reviews: NormalizedReview[],
  config: ModerationConfig,
  onFailure?: () => void,
): Promise<NormalizedReview[]> {
  return moderateItems(
    reviews,
    config,
    review => `${review.title || ''} ${review.text}`,
    onFailure,
  )
}

/** Moderate the text snippets carried by platform summaries (e.g. Tripadvisor) */
export async function moderateSummaries(
  summaries: PlatformSummary[] | undefined,
  config: ModerationConfig,
  onFailure?: () => void,
): Promise<PlatformSummary[] | undefined> {
  if (!summaries || !config.enabled) {
    return summaries
  }

  return Promise.all(summaries.map(async summary => (
    summary.snippets?.length
      ? { ...summary, snippets: await moderateItems(summary.snippets, config, s => s.text, onFailure) }
      : summary
  )))
}

/** Moderate every user-visible text in review insights: reviews, latest negatives and highlights */
export async function moderateInsights(
  insights: ReviewInsights,
  config: ModerationConfig,
  onFailure?: () => void,
): Promise<ReviewInsights> {
  if (!config.enabled) {
    return insights
  }

  const [reviews, latestNegative, highlights] = await Promise.all([
    moderateReviews(insights.reviews, config, onFailure),
    moderateReviews(insights.latestNegative, config, onFailure),
    moderateItems(insights.highlights, config, h => h.text, onFailure),
  ])

  return { ...insights, reviews, latestNegative, highlights }
}
