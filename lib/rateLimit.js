/**
 * Rate limiter oparty na in-memory Map.
 *
 * ⚠️  OGRANICZENIA:
 *  - Stan jest resetowany przy każdym restarcie serwera (hot-reload, restart).
 *  - Nie działa poprawnie w środowiskach wieloinstancyjnych (np. Vercel serverless,
 *    wiele kontenerów Docker) – każda instancja ma własny licznik.
 *  - Dla wdrożeń produkcyjnych rozważ zewnętrzny store, np. Redis (Upstash, ioredis).
 */
const tracker = new Map()


export function rateLimit(key, limit = 60, windowMs = 60000) {
  const now = Date.now()
  const record = tracker.get(key) || { count: 0, resetTime: now + windowMs }

  if (now > record.resetTime) {
    record.count = 1
    record.resetTime = now + windowMs
    tracker.set(key, record)
    return { success: true, remaining: limit - 1, reset: record.resetTime }
  }

  if (record.count >= limit) {
    return { success: false, remaining: 0, reset: record.resetTime }
  }

  record.count += 1
  tracker.set(key, record)
  return { success: true, remaining: limit - record.count, reset: record.resetTime }
}

if (typeof setInterval !== 'undefined') {
  setInterval(() => {
    const now = Date.now()
    for (const [key, value] of tracker.entries()) {
      if (now > value.resetTime) {
        tracker.delete(key)
      }
    }
  }, 120000)
}
