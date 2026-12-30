import { Display } from '@/lib/models/display'
import { logAudit } from '@/lib/models/auditLog'
import { getSchoolDateTime } from '@/lib/formatDate'

function parseTimeToMinutes(timeStr) {
  if (!timeStr || typeof timeStr !== 'string') return 7 * 60 + 30
  const [h, m] = timeStr.split(':').map(Number)
  if (Number.isNaN(h) || Number.isNaN(m)) return 7 * 60 + 30
  return h * 60 + m
}

export async function maybeAutoDrawLuckyNumber(display) {
  if (!display || !display.autoLuckyNumber || !display._id) {
    return display
  }

  const { date: todayStr, isWeekend, minutes: nowMinutes } = getSchoolDateTime()
  if (isWeekend || display.autoLuckyNumberLastDate === todayStr) {
    return display
  }

  const targetMinutes = parseTimeToMinutes(display.autoLuckyNumberTime || '07:30')
  if (nowMinutes < targetMinutes) {
    return display
  }

  const maxDraw = Math.max(1, Math.min(99, Number(display.autoLuckyNumberMax) || 35))
  let next = Math.floor(Math.random() * maxDraw) + 1
  if (maxDraw > 1 && next === Number(display.luckyNumber)) {
    next = (next % maxDraw) + 1
  }

  const updated = await Display.findOneAndUpdate(
    { _id: display._id, autoLuckyNumberLastDate: { $ne: todayStr } },
    { $set: { luckyNumber: next, autoLuckyNumberLastDate: todayStr } },
    { new: true },
  ).lean()

  if (!updated) {
    return display
  }

  await logAudit({
    userName: 'Automat',
    action: 'UPDATE',
    resource: 'LuckyNumber',
    resourceId: display._id.toString(),
    details: `Automatycznie wylosowano szczęśliwy numerek: ${next} (zakres 1–${maxDraw})`,
  })

  return updated
}
