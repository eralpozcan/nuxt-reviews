import { $fetch } from 'ofetch'
import type {
  NormalizedReview,
  ModerationConfig,
  ModerationResult,
  ModerationScores,
  PerspectiveAttribute,
  PlatformSummary,
  ReviewInsights,
} from '../../types'

// ============================================================
// Google Perspective API
// ============================================================

interface PerspectiveRequest {
  comment: { text: string }
  languages?: string[]
  requestedAttributes: Record<string, Record<string, never>>
}

interface PerspectiveResponse {
  attributeScores: Record<string, {
    summaryScore: { value: number }
  }>
}

const DEFAULT_ATTRIBUTES: PerspectiveAttribute[] = [
  'TOXICITY',
  'SEVERE_TOXICITY',
  'INSULT',
  'PROFANITY',
  'THREAT',
  'IDENTITY_ATTACK',
]

async function analyzeWithPerspective(
  text: string,
  apiKey: string,
  attributes: PerspectiveAttribute[] = DEFAULT_ATTRIBUTES,
  language?: string,
): Promise<ModerationResult> {
  const requestedAttributes: Record<string, Record<string, never>> = {}
  for (const attr of attributes) {
    requestedAttributes[attr] = {}
  }

  const body: PerspectiveRequest = {
    comment: { text },
    requestedAttributes,
  }

  if (language) {
    body.languages = [language]
  }

  const response = await $fetch<PerspectiveResponse>(
    `https://commentanalyzer.googleapis.com/v1alpha1/comments:analyze`,
    {
      method: 'POST',
      query: { key: apiKey },
      body,
    },
  )

  const scores: ModerationScores = {
    toxicity: response.attributeScores.TOXICITY?.summaryScore.value ?? 0,
    severeToxicity: response.attributeScores.SEVERE_TOXICITY?.summaryScore.value,
    insult: response.attributeScores.INSULT?.summaryScore.value,
    profanity: response.attributeScores.PROFANITY?.summaryScore.value,
    threat: response.attributeScores.THREAT?.summaryScore.value,
    identityAttack: response.attributeScores.IDENTITY_ATTACK?.summaryScore.value,
  }

  return { flagged: false, scores, provider: 'perspective' }
}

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

async function analyzeReview(
  text: string,
  config: ModerationConfig,
  language?: string,
): Promise<ModerationResult> {
  if (config.provider === 'openai') {
    return analyzeWithOpenAI(text, config.apiKey)
  }
  return analyzeWithPerspective(text, config.apiKey, config.attributes, language)
}

/**
 * Moderate any list of text-bearing items.
 * - action: 'filter' → removes flagged items from the list
 * - action: 'flag'   → keeps all items but attaches moderation data
 * Items without text are kept untouched.
 */
export async function moderateItems<T extends { moderation?: ModerationResult }>(
  items: T[],
  config: ModerationConfig,
  getText: (item: T) => string,
  getLanguage?: (item: T) => string | undefined,
): Promise<T[]> {
  if (!config.enabled || !config.apiKey) {
    return items
  }

  const threshold = config.toxicityThreshold ?? 0.7
  const action = config.action ?? 'filter'

  // Analyze all items in parallel (batched to avoid rate limits)
  const BATCH_SIZE = 10
  const moderated: T[] = []

  for (let i = 0; i < items.length; i += BATCH_SIZE) {
    const batch = items.slice(i, i + BATCH_SIZE)

    const results = await Promise.allSettled(
      batch.map((item) => {
        const text = getText(item).trim()
        return text ? analyzeReview(text, config, getLanguage?.(item)) : Promise.resolve(null)
      }),
    )

    for (const [j, result] of results.entries()) {
      const item = batch[j]!

      if (result.status === 'rejected' || result.value === null) {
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
): Promise<NormalizedReview[]> {
  return moderateItems(
    reviews,
    config,
    review => `${review.title || ''} ${review.text}`,
    review => review.language,
  )
}

/** Moderate the text snippets carried by platform summaries (e.g. Tripadvisor) */
export async function moderateSummaries(
  summaries: PlatformSummary[] | undefined,
  config: ModerationConfig,
): Promise<PlatformSummary[] | undefined> {
  if (!summaries || !config.enabled || !config.apiKey) {
    return summaries
  }

  return Promise.all(summaries.map(async summary => (
    summary.snippets?.length
      ? { ...summary, snippets: await moderateItems(summary.snippets, config, s => s.text) }
      : summary
  )))
}

/** Moderate every user-visible text in review insights: reviews, latest negatives and highlights */
export async function moderateInsights(
  insights: ReviewInsights,
  config: ModerationConfig,
): Promise<ReviewInsights> {
  if (!config.enabled || !config.apiKey) {
    return insights
  }

  const [reviews, latestNegative, highlights] = await Promise.all([
    moderateReviews(insights.reviews, config),
    moderateReviews(insights.latestNegative, config),
    moderateItems(insights.highlights, config, h => h.text),
  ])

  return { ...insights, reviews, latestNegative, highlights }
}
