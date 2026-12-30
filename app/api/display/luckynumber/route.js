import { Display } from '@/lib/models/display'
import { logAudit } from '@/lib/models/auditLog'
import { getSchoolDateTime } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export const PATCH = withAuth(async (request, { session }) => {
  const body = await request.json()
  const luckyNumber = Number(body.luckyNumber)

  if (luckyNumber < 0 || luckyNumber > 99 || Number.isNaN(luckyNumber)) {
    return api.badRequest('Wprowadź liczbę w zakresie od 0 do 99')
  }

  try {
    const { date: todayStr } = getSchoolDateTime()
    let display = await Display.findOne().sort({ _id: -1 })
    if (!display) {
      display = new Display({
        leftContentType: 'none',
        centerContentType: 'none',
        rightContentType: 'none',
        luckyNumber,
        autoLuckyNumberLastDate: todayStr,
      })
    } else {
      display.luckyNumber = luckyNumber
      // Mark today as handled so auto-draw will not overwrite manual choice
      display.autoLuckyNumberLastDate = todayStr
    }

    await display.save()

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'LuckyNumber',
      resourceId: display._id.toString(),
      details: `Ustawiono szczęśliwy numerek: ${luckyNumber}`,
    })

    return api.success({ message: 'Szczęśliwy numerek pomyślnie zaktualizowany' })
  } catch (err) {
    console.error('Update luckyNumber error:', err)
    return api.serverError('Błąd zapisu szczęśliwego numerka')
  }
})
