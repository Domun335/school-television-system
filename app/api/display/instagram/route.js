import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { Display } from '@/lib/models/display'

export async function POST(request) {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  const body = await request.json()
  const { instagramLink } = body

  await connectToDB()

  const display = await Display.findOne()
    .sort({ _id: -1 })
    .select('additionalContentType presentationId tiktokLink luckynumber')
    .lean()

  const newDisplay = new Display({
    additionalContentType: display.additionalContentType,
    presentationId: display.presentationId,
    luckynumber: display.luckynumber,
    tiktokLink: display.tiktokLink,
    instagramLink: instagramLink,
  })

  try {
    await newDisplay.save()
    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (err) {
    console.error('Update luckynumber error:', err)
    return Response.json({ message: 'Błąd zapisu' }, { status: 500 })
  }
}
