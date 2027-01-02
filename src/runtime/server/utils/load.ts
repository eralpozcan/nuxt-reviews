import type {
  FetchReviewsOptions,
  ModerationConfig,
  ProviderResult,
  ReviewInsights,
  SignalShelfProviderConfig,
} from '../../types'
import { withCache } from './cache'
import type { Loaded } from './cache'
import { moderateInsights, moderateReviews, moderateSummaries } from './moderation'
import { getProvider } from './providers'
import { fetchSignalShelfInsights } from './providers/signalshelf'

const loadCachedReviews = withCache('reviews', async (
  providerName: string,
  providerConfig: Record<string, unknown>,
  options: FetchReviewsOptions,
  moderation: ModerationConfig | undefined,
): Promise<Loaded<ProviderResult & { fetchedAt: string }>> => {
  const result = await getProvider(providerName).fetchReviews(providerConfig, options)
  const fetchedAt = new Date().toISOString()
  let complete = !result.partial

  if (!moderation?.enabled) return { data: { ...result, fetchedAt }, complete }

  const onFailure = () => {
    complete = false
  }
  const reviews = await moderateReviews(result.reviews, moderation, onFailure)
  const summaries = await moderateSummaries(result.summaries, moderation, onFailure)
  return { data: { ...result, reviews, summaries, fetchedAt }, complete }
})

/** Fetch and moderate the reviews of one provider */
export async function loadReviews(
  providerName: string,
  providerConfig: Record<string, unknown>,
  options: FetchReviewsOptions,
  moderation: ModerationConfig | undefined,
) {
  const { sorts } = getProvider(providerName)
  // Drop sort values the provider doesn't know: each one would be a new cache key and a billed call
  const sort = options.sort && (!sorts || sorts.includes(options.sort)) ? options.sort : undefined
  return loadCachedReviews(providerName, providerConfig, { ...options, sort }, moderation)
}

/** Fetch and moderate SignalShelf insights */
export const loadInsights = withCache('insights', async (
  config: SignalShelfProviderConfig,
  moderation: ModerationConfig | undefined,
): Promise<Loaded<ReviewInsights>> => {
  const insights = await fetchSignalShelfInsights(config)
  let complete = true
  const data = moderation?.enabled
    ? await moderateInsights(insights, moderation, () => {
        complete = false
      })
    : insights
  return { data, complete }
})
