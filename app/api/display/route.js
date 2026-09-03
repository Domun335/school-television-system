import { getSession } from '@/app/auth/session'
import { Display } from '@/lib/models/display'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'

export async function GET() {
  await connectToDB()

  let display = await Display.findOne()
    .sort({ _id: -1 })
    .select('leftContentType centerContentType rightContentType luckyNumber showNewsTicker')
    .lean()

  if (!display) {
    const defaultDisplay = new Display({
      leftContentType: 'none',
      centerContentType: 'none',
      rightContentType: 'none',
      luckyNumber: 0,
      showNewsTicker: true,
    })
    await defaultDisplay.save()
    display = defaultDisplay.toObject()
  }

  return Response.json({
    id: display._id,
    leftContentType: display.leftContentType || 'none',
    centerContentType: display.centerContentType || 'none',
    rightContentType: display.rightContentType || 'none',
    luckyNumber: display.luckyNumber ?? 0,
    showNewsTicker: display.showNewsTicker ?? true,
  })
}

export async function PATCH(request) {
  const session = await getSession()
  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  const body = await request.json()
  const { leftContentType, centerContentType, rightContentType, showNewsTicker } = body

  await connectToDB()

  const updateSet = {}
  if (leftContentType !== undefined) updateSet.leftContentType = leftContentType || 'none'
  if (centerContentType !== undefined) updateSet.centerContentType = centerContentType || 'none'
  if (rightContentType !== undefined) updateSet.rightContentType = rightContentType || 'none'
  if (showNewsTicker !== undefined) updateSet.showNewsTicker = Boolean(showNewsTicker)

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

    const tickerStatus = updatedDisplay.showNewsTicker ? 'WŁ' : 'WYŁ'
    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'Display',
      resourceId: updatedDisplay._id.toString(),
      details: `Ustawiono panele: L=${updatedDisplay.leftContentType}, C=${updatedDisplay.centerContentType}, P=${updatedDisplay.rightContentType}, Pasek=${tickerStatus}`,
    })

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (err) {
    console.error('Update display error:', err)
    return Response.json({ message: 'Błąd zapisu' }, { status: 500 })
  }
}
