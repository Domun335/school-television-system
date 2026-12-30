import { Display } from '@/lib/models/display'
import { DisplayUpdateSchema } from '@/app/api/definitions'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { maybeAutoDrawLuckyNumber } from '@/lib/luckyNumber'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

const DISPLAY_SELECT =
  'leftContentType centerContentType rightContentType luckyNumber showNewsTicker colorTheme weatherCity weatherLat weatherLon showWeather countdownTitle countdownDate showCountdown countdownAutoHide countdownHideAfterDays showBellCountdown urgentActive urgentMessage urgentMode nightModeEnabled schoolStartTime schoolEndTime nightModeWeekends autoLuckyNumber autoLuckyNumberMax autoLuckyNumberTime autoLuckyNumberLastDate'

export async function GET() {
  await connectToDB()

  let display = await Display.findOne().sort({ _id: -1 }).select(DISPLAY_SELECT).lean()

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
      showBellCountdown: true,
      urgentActive: false,
      urgentMessage: '',
      urgentMode: 'banner',
      nightModeEnabled: false,
      schoolStartTime: '07:00',
      schoolEndTime: '17:00',
      nightModeWeekends: true,
      autoLuckyNumber: false,
      autoLuckyNumberMax: 35,
      autoLuckyNumberTime: '07:30',
      autoLuckyNumberLastDate: '',
    })
    await defaultDisplay.save()
    display = defaultDisplay.toObject()
  }

  display = await maybeAutoDrawLuckyNumber(display)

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
    showBellCountdown: display.showBellCountdown ?? true,
    urgentActive: display.urgentActive ?? false,
    urgentMessage: display.urgentMessage || '',
    urgentMode: display.urgentMode || 'banner',
    nightModeEnabled: display.nightModeEnabled ?? false,
    schoolStartTime: display.schoolStartTime || '07:00',
    schoolEndTime: display.schoolEndTime || '17:00',
    nightModeWeekends: display.nightModeWeekends ?? true,
    autoLuckyNumber: display.autoLuckyNumber ?? false,
    autoLuckyNumberMax: display.autoLuckyNumberMax ?? 35,
    autoLuckyNumberTime: display.autoLuckyNumberTime || '07:30',
    autoLuckyNumberLastDate: display.autoLuckyNumberLastDate || '',
  })
}

export const PATCH = withAuth(async (request, { session }) => {
  const body = await request.json()
  const validated = DisplayUpdateSchema.safeParse(body)

  if (!validated.success) {
    return api.badRequest('Nieprawidłowe dane konfiguracji', validated.error.flatten().fieldErrors)
  }

  const updateSet = {}
  for (const [key, value] of Object.entries(validated.data)) {
    if (value !== undefined) {
      updateSet[key] = value
    }
  }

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
        runValidators: true,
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
