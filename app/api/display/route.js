import { connectToDB } from '@/lib/mongoose'
import { Display } from '@/lib/models/display'

export async function GET() {
  await connectToDB()

  const display = await Display.findOne()
    .sort({ _id: -1 })
    .select('additionalContentType presentationId luckynumber instagramLink')
    .lean()

  if (!display) {
    const defaultDisplay = new Display({
      additionalContentType: 'none',
      presentationId: null,
      luckynumber: 0,
      instagramLink: null,
    })
    await defaultDisplay.save()
  }

  return Response.json({
    id: display._id,
    additionalContentType: display.additionalContentType,
    presentationId: display.presentationId,
    luckynumber: display.luckynumber,
    instagramLink: display.instagramLink,
  })
}
