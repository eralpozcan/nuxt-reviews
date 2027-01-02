import { describe, it, expect, vi } from 'vitest'

import { $fetch } from 'ofetch'
import { moderateInsights, moderateReviews, moderateSummaries } from '../src/runtime/server/utils/moderation'
import type { NormalizedReview, ModerationConfig, PlatformSummary, ReviewInsights } from '../src/runtime/types'

vi.mock('ofetch', () => ({
  $fetch: vi.fn(),
}))

const mockedFetch = vi.mocked($fetch)

function createReview(overrides: Partial<NormalizedReview> = {}): NormalizedReview {
  return {
    id: `test_${Math.random()}`,
    provider: 'google',
    rating: 5,
    text: 'Great hotel!',
    author: { name: 'Test User' },
    publishedAt: new Date().toISOString(),
    ...overrides,
  }
}

function openAIResponse(harassment: number) {
  return {
    results: [{
      flagged: false,
      category_scores: {
        'hate': 0,
        harassment,
        'self-harm': 0,
        'sexual': 0,
        'violence': 0,
        'hate/threatening': 0,
        'harassment/threatening': 0,
      },
    }],
  }
}

describe('moderateReviews', () => {
  const openAIConfig: ModerationConfig = {
    enabled: true,
    provider: 'openai',
    apiKey: 'test-openai-key',
    toxicityThreshold: 0.7,
    action: 'filter',
  }

  it('returns reviews unchanged when moderation is disabled', async () => {
    const reviews = [createReview(), createReview()]
    const config: ModerationConfig = { ...openAIConfig, enabled: false }

    const result = await moderateReviews(reviews, config)

    expect(result).toHaveLength(2)
    expect(mockedFetch).not.toHaveBeenCalled()
  })

  it('returns reviews unchanged when apiKey is missing', async () => {
    const reviews = [createReview()]
    const config: ModerationConfig = { ...openAIConfig, apiKey: '' }
    const error = vi.spyOn(console, 'error').mockImplementation(() => {})

    const result = await moderateReviews(reviews, config)

    expect(result).toHaveLength(1)
    expect(error).toHaveBeenCalledWith(expect.stringContaining('NUXT_REVIEWS_MODERATION_API_KEY'))
    error.mockRestore()
  })

  it('filters toxic reviews above the threshold', async () => {
    const reviews = [
      createReview({ text: 'Wonderful experience!' }),
      createReview({ text: 'Terrible horrible awful place!' }),
      createReview({ text: 'Nice and clean room.' }),
    ]

    mockedFetch
      .mockResolvedValueOnce(openAIResponse(0.1))
      .mockResolvedValueOnce(openAIResponse(0.85))
      .mockResolvedValueOnce(openAIResponse(0.05))

    const result = await moderateReviews(reviews, openAIConfig)

    expect(result).toHaveLength(2)
    expect(result[0]!.text).toBe('Wonderful experience!')
    expect(result[1]!.text).toBe('Nice and clean room.')
  })

  it('flags toxic reviews instead of filtering with action: flag', async () => {
    const reviews = [
      createReview({ text: 'Good place' }),
      createReview({ text: 'Horrible staff!' }),
    ]

    const config: ModerationConfig = { ...openAIConfig, action: 'flag' }

    mockedFetch
      .mockResolvedValueOnce(openAIResponse(0.1))
      .mockResolvedValueOnce(openAIResponse(0.9))

    const result = await moderateReviews(reviews, config)

    expect(result).toHaveLength(2)

    expect(result[0]!.moderation?.flagged).toBe(false)
    expect(result[0]!.moderation?.scores.toxicity).toBe(0.1)
    expect(result[0]!.moderation?.provider).toBe('openai')

    expect(result[1]!.moderation?.flagged).toBe(true)
    expect(result[1]!.moderation?.scores.toxicity).toBe(0.9)
  })

  it('respects custom toxicity threshold', async () => {
    const reviews = [createReview({ text: 'Meh, not great.' })]
    const config: ModerationConfig = { ...openAIConfig, toxicityThreshold: 0.5 }

    mockedFetch.mockResolvedValueOnce(openAIResponse(0.6))

    const result = await moderateReviews(reviews, config)

    expect(result).toHaveLength(0) // 0.6 >= 0.5 threshold, filtered out
  })

  it('keeps review if moderation API fails', async () => {
    const reviews = [createReview({ text: 'Nice hotel' })]

    mockedFetch.mockRejectedValueOnce(new Error('API error'))

    const result = await moderateReviews(reviews, openAIConfig)

    expect(result).toHaveLength(1)
    expect(result[0]!.text).toBe('Nice hotel')
  })

  it('combines title and text for analysis', async () => {
    const reviews = [createReview({ title: 'Bad Title', text: 'Bad content' })]

    mockedFetch.mockResolvedValueOnce(openAIResponse(0.1))

    await moderateReviews(reviews, openAIConfig)

    expect(mockedFetch).toHaveBeenCalledWith(
      expect.stringContaining('api.openai.com'),
      expect.objectContaining({
        body: { input: 'Bad Title Bad content' },
      }),
    )
  })
})

// Any text containing "TOXIC" scores above the threshold
function mockModerationByText() {
  mockedFetch.mockImplementation((async (_url: string, opts: { body: { input: string } }) =>
    openAIResponse(opts.body.input.includes('TOXIC') ? 0.95 : 0.05)) as unknown as typeof $fetch)
}

describe('moderateInsights', () => {
  const config: ModerationConfig = {
    enabled: true,
    provider: 'openai',
    apiKey: 'test-openai-key',
    toxicityThreshold: 0.7,
    action: 'filter',
  }

  function createInsights(): ReviewInsights {
    return {
      provider: 'signalshelf',
      reviewsAnalyzed: 3,
      averageRating: 3,
      ratingDistribution: {},
      trend: {},
      aspects: {},
      sources: {},
      reviews: [createReview({ text: 'Lovely' }), createReview({ text: 'TOXIC review' })],
      latestNegative: [createReview({ rating: 1, text: 'TOXIC complaint' }), createReview({ rating: 2, text: 'Cold room' })],
      highlights: [
        { text: 'Friendly staff', raw: 'Friendly staff' },
        { text: 'TOXIC highlight', raw: 'TOXIC highlight' },
        { text: '', raw: { score: 1 } },
      ],
      fetchedAt: new Date().toISOString(),
    }
  }

  it('filters toxic reviews, latest negatives and highlights', async () => {
    mockedFetch.mockReset()
    mockModerationByText()

    const result = await moderateInsights(createInsights(), config)

    expect(result.reviews.map(r => r.text)).toEqual(['Lovely'])
    expect(result.latestNegative.map(r => r.text)).toEqual(['Cold room'])
    // Highlights without text are kept and not sent to the moderation API
    expect(result.highlights.map(h => h.text)).toEqual(['Friendly staff', ''])
    expect(mockedFetch).toHaveBeenCalledTimes(6)
    // Pass-through analysis is untouched
    expect(result.averageRating).toBe(3)
  })

  it('flags instead of filtering when action is flag', async () => {
    mockedFetch.mockReset()
    mockModerationByText()

    const result = await moderateInsights(createInsights(), { ...config, action: 'flag' })

    expect(result.highlights).toHaveLength(3)
    expect(result.highlights[1]!.moderation?.flagged).toBe(true)
    expect(result.highlights[0]!.moderation?.flagged).toBe(false)
    expect(result.highlights[2]!.moderation).toBeUndefined()
    expect(result.latestNegative[0]!.moderation?.flagged).toBe(true)
  })

  it('returns insights unchanged when moderation is disabled', async () => {
    mockedFetch.mockReset()
    const insights = createInsights()

    const result = await moderateInsights(insights, { ...config, enabled: false })

    expect(result).toBe(insights)
    expect(mockedFetch).not.toHaveBeenCalled()
  })
})

describe('moderateSummaries', () => {
  const config: ModerationConfig = {
    enabled: true,
    provider: 'openai',
    apiKey: 'test-openai-key',
    action: 'filter',
  }

  it('filters toxic snippets and keeps summaries without snippets', async () => {
    mockedFetch.mockReset()
    mockModerationByText()

    const summaries: PlatformSummary[] = [
      {
        provider: 'signalshelf',
        platform: 'tripadvisor',
        rating: 4,
        snippets: [{ id: 'a', text: 'Great view' }, { id: 'b', text: 'TOXIC snippet' }],
      },
      { provider: 'signalshelf', platform: 'tripadvisor', rating: 3 },
    ]

    const result = await moderateSummaries(summaries, config)

    expect(result![0]!.snippets!.map(s => s.id)).toEqual(['a'])
    expect(result![0]!.rating).toBe(4)
    expect(result![1]).toBe(summaries[1])
  })

  it('returns undefined when there are no summaries', async () => {
    expect(await moderateSummaries(undefined, config)).toBeUndefined()
  })
})
