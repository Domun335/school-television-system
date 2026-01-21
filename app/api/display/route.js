import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { Display } from '@/lib/models/display'

export async function GET() {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  const display = await Display.findOne()
    .sort({ _id: -1 })
    .select('additionalContentType presentationId luckynumber tiktokLink instagramLink')
    .lean()

  if (!display) {
    const defaultDisplay = new Display({
      additionalContentType: 'none',
      presentationId: null,
      luckynumber: 0,
      tiktokLink: null,
      instagramLink: null,
    })
    await defaultDisplay.save()
  }

  return Response.json({
    id: display._id,
    additionalContentType: display.additionalContentType,
    presentationId: display.presentationId,
    luckynumber: display.luckynumber,
    tiktokLink: display.tiktokLink,
    instagramLink: display.instagramLink,
  })
}
