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
      'leftContentType centerContentType rightContentType luckyNumber showNewsTicker colorTheme weatherCity weatherLat weatherLon showWeather countdownTitle countdownDate showCountdown countdownAutoHide countdownHideAfterDays',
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
      countdownAutoHide: false,
      countdownHideAfterDays: 1,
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
    countdownAutoHide: display.countdownAutoHide ?? false,
    countdownHideAfterDays: display.countdownHideAfterDays ?? 1,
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
    countdownAutoHide,
    countdownHideAfterDays,
  } = body

  const updateSet = {}
  if (leftContentType !== undefined) updateSet.leftContentType = leftContentType || 'none'
  if (centerContentType !== undefined) updateSet.centerContentType = centerContentType || 'none'
  if (rightContentType !== undefined) updateSet.rightContentType = rightContentType || 'none'
  if (showNewsTicker !== undefined) updateSet.showNewsTicker = Boolean(showNewsTicker)
  if (colorTheme !== undefined) updateSet.colorTheme = colorTheme

  if (weatherCity !== undefined) updateSet.weatherCity = String(weatherCity).trim().slice(0, 80)
  if (weatherLat !== undefined) {
    const latNum = Number(weatherLat)
    updateSet.weatherLat = isNaN(latNum) ? 52.23 : Math.max(-90, Math.min(90, latNum))
  }
  if (weatherLon !== undefined) {
    const lonNum = Number(weatherLon)
    updateSet.weatherLon = isNaN(lonNum) ? 21.01 : Math.max(-180, Math.min(180, lonNum))
  }
  if (showWeather !== undefined) updateSet.showWeather = Boolean(showWeather)

  if (countdownTitle !== undefined) updateSet.countdownTitle = String(countdownTitle).trim().slice(0, 100)
  if (countdownDate !== undefined) updateSet.countdownDate = String(countdownDate).trim().slice(0, 20)
  if (showCountdown !== undefined) updateSet.showCountdown = Boolean(showCountdown)
  if (countdownAutoHide !== undefined) updateSet.countdownAutoHide = Boolean(countdownAutoHide)
  if (countdownHideAfterDays !== undefined)
    updateSet.countdownHideAfterDays = Math.max(0, Math.min(365, parseInt(countdownHideAfterDays, 10) || 0))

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
