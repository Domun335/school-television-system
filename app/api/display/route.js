import { Display } from '@/lib/models/display'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export async function GET() {
  await connectToDB()

  let display = await Display.findOne()
    .sort({ _id: -1 })
    .select(
      'leftContentType centerContentType rightContentType luckyNumber showNewsTicker colorTheme weatherCity weatherLat weatherLon showWeather countdownTitle countdownDate showCountdown',
    )
    .lean()

  if (!display) {
    const defaultDisplay = new Display({
      leftContentType: 'none',
      centerContentType: 'none',
      rightContentType: 'none',
      luckyNumber: 0,
      showNewsTicker: true,
      colorTheme: 'amber',
      weatherCity: 'Warszawa',
      weatherLat: 52.23,
      weatherLon: 21.01,
      showWeather: true,
      countdownTitle: '',
      countdownDate: '',
      showCountdown: false,
    })
    await defaultDisplay.save()
    display = defaultDisplay.toObject()
  }

  return api.success({
    id: display._id,
    leftContentType: display.leftContentType || 'none',
    centerContentType: display.centerContentType || 'none',
    rightContentType: display.rightContentType || 'none',
    luckyNumber: display.luckyNumber ?? 0,
    showNewsTicker: display.showNewsTicker ?? true,
    colorTheme: display.colorTheme || 'amber',
    weatherCity: display.weatherCity || 'Warszawa',
    weatherLat: display.weatherLat ?? 52.23,
    weatherLon: display.weatherLon ?? 21.01,
    showWeather: display.showWeather ?? true,
    countdownTitle: display.countdownTitle || '',
    countdownDate: display.countdownDate || '',
    showCountdown: display.showCountdown ?? false,
  })
}

export const PATCH = withAuth(async (request, { session }) => {
  const body = await request.json()
  const {
    leftContentType,
    centerContentType,
    rightContentType,
    showNewsTicker,
    colorTheme,
    weatherCity,
    weatherLat,
    weatherLon,
    showWeather,
    countdownTitle,
    countdownDate,
    showCountdown,
  } = body

  const updateSet = {}
  if (leftContentType !== undefined) updateSet.leftContentType = leftContentType || 'none'
  if (centerContentType !== undefined) updateSet.centerContentType = centerContentType || 'none'
  if (rightContentType !== undefined) updateSet.rightContentType = rightContentType || 'none'
  if (showNewsTicker !== undefined) updateSet.showNewsTicker = Boolean(showNewsTicker)
  if (colorTheme !== undefined) updateSet.colorTheme = colorTheme

  if (weatherCity !== undefined) updateSet.weatherCity = String(weatherCity).trim()
  if (weatherLat !== undefined) updateSet.weatherLat = Number(weatherLat)
  if (weatherLon !== undefined) updateSet.weatherLon = Number(weatherLon)
  if (showWeather !== undefined) updateSet.showWeather = Boolean(showWeather)

  if (countdownTitle !== undefined) updateSet.countdownTitle = String(countdownTitle).trim()
  if (countdownDate !== undefined) updateSet.countdownDate = String(countdownDate).trim()
  if (showCountdown !== undefined) updateSet.showCountdown = Boolean(showCountdown)

  try {
    const updatedDisplay = await Display.findOneAndUpdate(
      {},
      {
        $set: updateSet,
      },
      {
        sort: { _id: -1 },
        new: true,
        upsert: true,
      },
    )

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'Display',
      resourceId: updatedDisplay._id.toString(),
      details: 'Zaktualizowano konfigurację ekranu (motyw, panele, pogodę lub licznik)',
    })

    return api.success({ message: 'Dane pomyślnie zaktualizowane' })
  } catch (err) {
    console.error('Update display error:', err)
    return api.serverError('Błąd zapisu konfiguracji')
  }
})
