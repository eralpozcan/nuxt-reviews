import type { FetchReviewsOptions } from '../../types'

interface RequestDefaults {
  maxReviews?: number
  minRating?: number
  defaultLanguage?: string
  languages?: string[]
}

const text = (value: unknown) => (typeof value === 'string' && value) || undefined

/** Read the public query string. `maxReviews` is a hard cap: provider calls are billed. */
export function parseReviewsQuery(query: Record<string, unknown>, defaults: RequestDefaults) {
  const max = defaults.maxReviews || 50
  const requested = text(query.language)
  const language = requested && (!defaults.languages?.length || defaults.languages.includes(requested)) ? requested : undefined
  const options: FetchReviewsOptions = {
    limit: Math.min(max, Math.max(1, Math.floor(Number(query.limit)) || max)),
    language: language || defaults.defaultLanguage || undefined,
    sort: text(query.sort),
    pageToken: text(query.pageToken),
  }
  return { options, minRating: Number(query.minRating) || defaults.minRating || undefined }
}

/** Loggable message of a fetch error. ofetch messages contain the full URL, including API keys in the query. */
export function safeErrorMessage(error: unknown): string {
  const message = error instanceof Error ? error.message : String(error)
  return message.replace(/([?&](?:api_?key|key)=)[^&\s"]+/gi, '$1***')
}
