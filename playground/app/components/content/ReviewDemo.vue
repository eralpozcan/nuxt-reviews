<script setup lang="ts">
// Live docs example: renders the module's own components with the mock provider, so no API key is needed.
const props = withDefaults(defineProps<{
  kind: 'stars' | 'card' | 'list' | 'summary' | 'composable'
  limit?: number | string
  rating?: number | string
  size?: 'sm' | 'md' | 'lg'
  columns?: 1 | 2 | 3
}>(), {
  limit: 3,
  rating: 4.5,
  size: 'md',
  columns: 1
})

const limit = Number(props.kind === 'card' ? 1 : props.limit)
const { reviews, aggregate, pending } = useReviews({
  provider: 'mock',
  limit,
  immediate: props.kind !== 'stars'
})

const json = computed(() => JSON.stringify({
  aggregate: aggregate.value,
  reviews: reviews.value.slice(0, 1)
}, null, 2))
</script>

<template>
  <div class="not-prose my-6 rounded-lg border border-default">
    <div class="flex items-center gap-2 border-b border-default px-4 py-2 text-xs text-muted">
      <UIcon
        name="i-lucide-flask-conical"
        class="size-4"
      />
      Live example — mock provider, no API key
    </div>
    <div class="p-4">
      <ReviewStars
        v-if="kind === 'stars'"
        :rating="Number(rating)"
        :size="size"
      />
      <ReviewCard
        v-else-if="kind === 'card' && reviews[0]"
        :review="reviews[0]"
        show-provider
      />
      <ReviewList
        v-else-if="kind === 'list'"
        :reviews="reviews"
        :loading="pending"
        :columns="columns"
        show-provider
        :truncate="140"
      />
      <ReviewSummary
        v-else-if="kind === 'summary' && aggregate"
        :aggregate="aggregate"
        title="Guest reviews"
      />
      <pre
        v-else-if="kind === 'composable'"
        class="max-h-80 overflow-auto text-xs"
      >{{ json }}</pre>
    </div>
  </div>
</template>
