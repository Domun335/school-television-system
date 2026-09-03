import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { Display } from '@/lib/models/display'
import { logAudit } from '@/lib/models/auditLog'

export async function PATCH(request) {
  const session = await getSession()
  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  const body = await request.json()
  const luckyNumber = Number(body.luckyNumber)

  if (luckyNumber < 0 || luckyNumber > 99 || Number.isNaN(luckyNumber)) {
    return Response.json({ message: 'Wprowadź liczbę w zakresie od 0 do 99' }, { status: 400 })
  }

  await connectToDB()

  try {
    let display = await Display.findOne().sort({ _id: -1 })
    if (!display) {
      display = new Display({
        leftContentType: 'none',
        centerContentType: 'none',
        rightContentType: 'none',
        luckyNumber,
      })
    } else {
      display.luckyNumber = luckyNumber
    }

    await display.save()

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'LuckyNumber',
      resourceId: display._id.toString(),
      details: `Ustawiono szczęśliwy numerek: ${luckyNumber}`,
    })

    return Response.json({ message: 'Szczęśliwy numerek pomyślnie zaktualizowany' }, { status: 200 })
  } catch (err) {
    console.error('Update luckyNumber error:', err)
    return Response.json({ message: 'Błąd zapisu szczęśliwego numerka' }, { status: 500 })
  }
}
