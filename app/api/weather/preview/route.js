import { getWeatherData } from '@/lib/weather'
import * as api from '@/lib/api/apiResponse'
import { withAuth } from '@/lib/api/withAuth'

export const GET = withAuth(async (request) => {
  const { searchParams } = new URL(request.url)
  const lat = parseFloat(searchParams.get('lat'))
  const lon = parseFloat(searchParams.get('lon'))
  const rawCity = searchParams.get('city') || 'Warszawa'
  const city = String(rawCity).trim().slice(0, 80) || 'Warszawa'

  if (
    isNaN(lat) ||
    isNaN(lon) ||
    lat < -90 ||
    lat > 90 ||
    lon < -180 ||
    lon > 180
  ) {
    return api.badRequest('Nieprawidłowe współrzędne geograficzne (szerokość: -90..90, długość: -180..180)')
  }

  try {
    const weather = await getWeatherData(lat, lon, city)
    return api.success(weather)
  } catch (error) {
    console.error('Weather preview error:', error.message)
    return api.serverError('Nie udało się pobrać danych pogodowych')
  }
})
