import { verifySession } from '@/app/auth/session'
import { Display } from '@/lib/models/display'
import { connectToDB } from '@/lib/mongoose'

export async function GET() {
  await connectToDB()

  const display = await Display.findOne()
    .sort({ _id: -1 })
    .select('leftContentType centerContentType rightContentType luckyNumber')
    .lean()

  if (!display) {
    const defaultDisplay = new Display({
      leftContentType: 'none',
      centerContentType: 'none',
      rightContentType: 'none',
      luckyNumber: 0,
    })
    await defaultDisplay.save()
  }

  return Response.json({
    id: display._id,
    leftContentType: display.leftContentType,
    centerContentType: display.centerContentType,
    rightContentType: display.rightContentType,
    luckyNumber: display.luckyNumber,
  })
}

export async function PATCH(request) {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  const body = await request.json()
  const { leftContentType, centerContentType, rightContentType } = body

  await connectToDB()

  try {
    const updatedDisplay = await Display.findOneAndUpdate(
      {},
      {
        $set: {
          leftContentType: leftContentType,
          centerContentType: centerContentType,
          rightContentType: rightContentType,
        },
      },
      {
        sort: { _id: -1 },
        new: true,
      },
    )

    if (!updatedDisplay) {
      const defaultDisplay = new Display({
        leftContentType: leftContentType,
        centerContentType: centerContentType,
        rightContentType: rightContentType,
        luckyNumber: 0,
      })
      await defaultDisplay.save()
    }

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (err) {
    console.error('Update display error:', err)
    return Response.json({ message: 'Błąd zapisu' }, { status: 500 })
  }
}
