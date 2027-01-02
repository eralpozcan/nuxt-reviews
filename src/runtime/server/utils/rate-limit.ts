/** Thrown instead of calling a provider; the routes answer with 429 */
export class RateLimitError extends Error {
  constructor() {
    super('Too many uncached review requests, try again in a minute')
  }
}

const WINDOW = 60_000
let windowStart = 0
let count = 0

/**
 * Cap provider fetches per minute, whoever asks: every new `?language=` or `?limit=` value
 * misses the cache and may be billed. Not per IP, which is spoofable or shared behind a proxy.
 * shortcut: counted per server instance, move to shared storage if many instances run at once
 */
export function assertRateLimit(limit: number | false | undefined): void {
  if (!limit || import.meta.prerender) return

  const now = Date.now()
  if (now - windowStart >= WINDOW) {
    windowStart = now
    count = 0
  }
  if (count >= limit) throw new RateLimitError()
  count++
}
