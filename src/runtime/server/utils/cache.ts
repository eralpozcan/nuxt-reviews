import { useStorage } from 'nitropack/runtime'
import { useRuntimeConfig } from '#imports'
import { assertRateLimit } from './rate-limit'
import { safeErrorMessage } from './request'

export interface Loaded<T> {
  data: T
  /** False when a source or a moderation call failed: such results are never cached */
  complete: boolean
}

interface CacheEntry<T> {
  data: T
  savedAt: number
  /** Set after a failed refresh: serve the old data until then instead of waiting for a broken provider */
  retryAt?: number
}

const MAX_STALE = 24 * 60 * 60 * 1000
const RETRY_DELAY = 60_000

/** The arguments contain API keys, so storage keys must only hold their hash */
async function hashArgs(args: unknown[]): Promise<string> {
  const digest = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(JSON.stringify(args)))
  return Array.from(new Uint8Array(digest), byte => byte.toString(16).padStart(2, '0')).join('')
}

/**
 * Cache `load` in Nitro's `cache` storage for `cacheTTL` seconds and rate limit the calls that miss.
 * When a refresh fails, the last complete result is served for up to 24 more hours
 * (Nitro's own cached functions can't do that, hence this helper).
 */
export function withCache<A extends unknown[], T>(name: string, load: (...args: A) => Promise<Loaded<T>>) {
  const pending = new Map<string, Promise<T>>()

  async function read(key: string, args: A, ttl: number, rateLimit: number | false | undefined): Promise<T> {
    const storage = useStorage('cache')
    const logStorageError = (error: unknown) => {
      console.error('[nuxt-reviews] Cache storage failed:', safeErrorMessage(error))
      return null
    }
    const save = (entry: CacheEntry<T>) =>
      storage.setItem(key, entry as never, { ttl: (ttl + MAX_STALE) / 1000 }).catch(logStorageError)

    const entry = await storage.getItem(key).catch(logStorageError) as CacheEntry<T> | null
    const now = Date.now()
    const age = entry ? now - entry.savedAt : Infinity
    const fallback = entry && age < ttl + MAX_STALE ? entry : undefined

    if (fallback && (age < ttl || now < (fallback.retryAt ?? 0))) return fallback.data

    try {
      assertRateLimit(rateLimit)
      const { data, complete } = await load(...args)
      if (complete) {
        await save({ data, savedAt: now })
        return data
      }
      if (!fallback) return data
      console.warn(`[nuxt-reviews] Incomplete ${name} refresh, serving the last complete result`)
    }
    catch (error: unknown) {
      if (!fallback) throw error
      console.warn(`[nuxt-reviews] Could not refresh ${name}, serving the last complete result:`, safeErrorMessage(error))
    }

    await save({ ...fallback, retryAt: Date.now() + RETRY_DELAY })
    return fallback.data
  }

  return async (...args: A): Promise<T> => {
    const { cache, cacheTTL, rateLimit } = useRuntimeConfig().reviews
    if (!cache || !cacheTTL) {
      assertRateLimit(rateLimit)
      return (await load(...args)).data
    }

    const key = `nuxt-reviews:${name}:${await hashArgs(args)}.json`
    let current = pending.get(key)
    if (!current) {
      current = read(key, args, cacheTTL * 1000, rateLimit).finally(() => pending.delete(key))
      pending.set(key, current)
    }
    return current
  }
}
