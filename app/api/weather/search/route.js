import * as api from '@/lib/api/apiResponse'
import { withAuth } from '@/lib/api/withAuth'

const geocodingCache = new Map()
const GEOCODE_CACHE_TTL_MS = 12 * 60 * 60 * 1000 // 12 hours

export const GET = withAuth(async (request) => {
  const { searchParams } = new URL(request.url)
  const rawQuery = searchParams.get('q') || searchParams.get('name') || ''
  const query = String(rawQuery).trim().slice(0, 80)

  if (query.length < 2) {
    return api.success([])
  }

  const cacheKey = query.toLowerCase()
  const cached = geocodingCache.get(cacheKey)
  const now = Date.now()

  if (cached && now - cached.timestamp < GEOCODE_CACHE_TTL_MS) {
    return api.success(cached.data)
  }

  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), 5000)

  try {
    const url = `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(query)}&count=10&language=pl&format=json`

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'SchoolTVSystem/2.2' },
    })

    if (!res.ok) {
      return api.success([])
    }

    const data = await res.json()
    const rawResults = Array.isArray(data?.results) ? data.results : []

    const normalized = rawResults.map((item) => ({
      id: item.id,
      name: item.name,
      latitude: Number(Number(item.latitude).toFixed(2)),
      longitude: Number(Number(item.longitude).toFixed(2)),
      admin1: item.admin1 || '',
      country: item.country || '',
      countryCode: (item.country_code || '').toUpperCase(),
    }))

    // Prioritize results from Poland (PL), then preserve relevance
    normalized.sort((a, b) => {
      if (a.countryCode === 'PL' && b.countryCode !== 'PL') return -1
      if (b.countryCode === 'PL' && a.countryCode !== 'PL') return 1
      return 0
    })

    // Store in cache (limit cache size to 500 items)
    if (geocodingCache.size > 500) {
      const oldestKey = geocodingCache.keys().next().value
      if (oldestKey) geocodingCache.delete(oldestKey)
    }
    geocodingCache.set(cacheKey, { timestamp: now, data: normalized })

    return api.success(normalized)
  } catch (error) {
    if (error.name !== 'AbortError') {
      console.error('Geocoding search error:', error.message)
    }
    return api.success([])
  } finally {
    clearTimeout(timeoutId)
  }
})
