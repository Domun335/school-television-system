import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { Display } from '@/lib/models/display'

export async function POST(request) {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  const body = await request.json()
  const { luckynumber } = body

  if (luckynumber < 0 || luckynumber > 99 || Number.isNaN(luckynumber)) {
    return Response.json(
      { message: 'Wprowadź liczbe w zakresie od 0 do 99' },
      { status: 400 }
    )
  }

  await connectToDB()

  const display = await Display.findOne()
    .sort({ _id: -1 })
    .select('additionalContentType presentationId tiktokLink instagramLink')
    .lean()

  const newDisplay = new Display({
    additionalContentType: display.additionalContentType,
    presentationId: display.presentationId,
    luckynumber: luckynumber,
    tiktokLink: display.tiktokLink,
    instagramLink: display.instagramLink,
  })

  try {
    await newDisplay.save()
    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (err) {
    console.error('Update luckynumber error:', err)
    return Response.json({ success: false, message: 'Błąd zapisu' }, { status: 500 })
  }
}
