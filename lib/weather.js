const weatherCache = new Map()
const CACHE_TTL_MS = 10 * 60 * 1000 // 10 minutes

export function getWeatherCondition(wmoCode) {
  const code = Number(wmoCode)
  if (code === 0) return { label: 'Słonecznie', icon: 'Sun' }
  if (code === 1 || code === 2) return { label: 'Częściowo słonecznie', icon: 'CloudSun' }
  if (code === 3) return { label: 'Pochmurno', icon: 'Cloud' }
  if (code === 45 || code === 48) return { label: 'Mgła', icon: 'CloudFog' }
  if (code >= 51 && code <= 57) return { label: 'Mżawka', icon: 'CloudDrizzle' }
  if (code >= 61 && code <= 67) return { label: 'Deszcz', icon: 'CloudRain' }
  if (code >= 71 && code <= 77) return { label: 'Śnieg', icon: 'CloudSnow' }
  if (code >= 80 && code <= 82) return { label: 'Przelotny deszcz', icon: 'CloudRain' }
  if (code >= 85 && code <= 86) return { label: 'Przelotny śnieg', icon: 'CloudSnow' }
  if (code >= 95) return { label: 'Burza', icon: 'CloudLightning' }
  return { label: 'Umiarkowanie', icon: 'Cloud' }
}

export async function getWeatherData(latitude = 52.23, longitude = 21.01, cityName = 'Warszawa') {
  const lat = Number(latitude) || 52.23
  const lon = Number(longitude) || 21.01
  const cacheKey = `${lat.toFixed(2)},${lon.toFixed(2)}`
  const now = Date.now()

  const cached = weatherCache.get(cacheKey)
  if (cached && now - cached.timestamp < CACHE_TTL_MS) {
    return cached.data
  }

  try {
    const url = `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m,apparent_temperature,weather_code,wind_speed_10m&timezone=auto`
    const controller = new AbortController()
    const timeoutId = setTimeout(() => controller.abort(), 5000)

    const res = await fetch(url, {
      signal: controller.signal,
      headers: { 'User-Agent': 'SchoolTVSystem/3.1' },
    })
    clearTimeout(timeoutId)

    if (!res.ok) {
      throw new Error(`Open-Meteo error: ${res.status}`)
    }

    const data = await res.json()
    const current = data.current || {}
    const condition = getWeatherCondition(current.weather_code)

    const weatherResult = {
      city: cityName || 'Warszawa',
      temperature: Math.round(current.temperature_2m ?? 0),
      apparentTemperature: Math.round(current.apparent_temperature ?? current.temperature_2m ?? 0),
      humidity: Math.round(current.relative_humidity_2m ?? 0),
      windSpeed: Math.round(current.wind_speed_10m ?? 0),
      weatherCode: current.weather_code ?? 0,
      conditionLabel: condition.label,
      icon: condition.icon,
      updatedAt: new Date().toISOString(),
    }

    weatherCache.set(cacheKey, { timestamp: now, data: weatherResult })
    return weatherResult
  } catch (error) {
    console.error('Weather fetch error:', error.message)
    if (cached) {
      return cached.data
    }

    return {
      city: cityName || 'Warszawa',
      temperature: 18,
      apparentTemperature: 18,
      humidity: 50,
      windSpeed: 10,
      weatherCode: 1,
      conditionLabel: 'Częściowo słonecznie',
      icon: 'CloudSun',
      updatedAt: new Date().toISOString(),
      fallback: true,
    }
  }
}
