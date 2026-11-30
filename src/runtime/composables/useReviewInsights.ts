import type { ComputedRef, ref } from 'vue'
import { computed } from 'vue'
import { useFetch, useRuntimeConfig } from '#imports'
import type { ReviewInsights } from '../types'

export interface UseReviewInsightsOptions {
  /** Enable/disable immediate fetch (default: true) */
  immediate?: boolean
}

export interface UseReviewInsightsReturn {
  /** Insights returned by SignalShelf, or null before the first successful fetch */
  insights: ComputedRef<ReviewInsights | null>
  /** Loading state */
  pending: ReturnType<typeof ref<boolean>>
  /** Error state */
  error: ReturnType<typeof ref<Error | null>>
  /** Re-fetch insights */
  refresh: () => Promise<void>
}

/**
 * Cross-platform review analysis (average, distribution, trend, aspect sentiment, highlights)
 * computed by SignalShelf for the sources configured in `reviews.providers.signalshelf`.
 */
export function useReviewInsights(options: UseReviewInsightsOptions = {}): UseReviewInsightsReturn {
  const config = useRuntimeConfig()
  const apiPrefix = config.public.reviews?.apiPrefix || '/api/_reviews'

  const { data, pending, error, refresh: _refresh } = useFetch<ReviewInsights>(`${apiPrefix}/insights`, {
    immediate: options.immediate !== false,
  })

  const insights = computed(() => data.value || null)

  const refresh = async () => {
    await _refresh()
  }

  return {
    insights,
    pending,
    error,
    refresh,
  }
}
