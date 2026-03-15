import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { Display } from '@/lib/models/display'

export async function PATCH(request) {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  const body = await request.json()
  const { luckyNumber } = body

  if (luckyNumber < 0 || luckyNumber > 99 || Number.isNaN(luckyNumber)) {
    return Response.json(
      { message: 'Wprowadź liczbę w zakresie od 0 do 99' },
      { status: 400 },
    )
  }

  await connectToDB()

  try {
    const updatedDisplay = await Display.findOneAndUpdate(
      {},
      { $set: { luckyNumber: luckyNumber } },
      {
        sort: { _id: -1 },
        new: true,
      },
    )

    if (!updatedDisplay) {
      const defaultDisplay = new Display({
        leftContentType: 'none',
        centerContentType: 'none',
        rightContentType: 'none',
        luckyNumber: luckyNumber,
      })
      await defaultDisplay.save()
    }

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (err) {
    console.error('Update luckyNumber error:', err)
    return Response.json({ message: 'Błąd zapisu' }, { status: 500 })
  }
}
