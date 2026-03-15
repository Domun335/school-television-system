import { IframeSchema } from '@/app/api/definitions'
import { verifySession } from '@/app/auth/session'
import { Iframe } from '@/lib/models/iframe'
import { connectToDB } from '@/lib/mongoose'

export async function GET() {
  await connectToDB()

  const iframe = await Iframe.findOne().sort({ _id: -1 }).select('src style').lean()

  if (!iframe) {
    const defaultIframe = new Iframe({
      src: ' ',
      style: '',
    })
    defaultIframe.save()
  }

  return Response.json({
    id: iframe._id,
    src: iframe.src,
    style: iframe.style,
  })
}

export async function PATCH(request) {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  const body = await request.json()
  const { src, style } = body

  const validatedFields = IframeSchema.safeParse({ src, style })

  if (!validatedFields.success) {
    return Response.json(
      { message: validatedFields.error.flatten().fieldErrors },
      { status: 400 },
    )
  }

  await connectToDB()

  try {
    const updatedIframe = await Iframe.findOneAndUpdate(
      {},
      {
        $set: {
          src: src,
          style: style,
        },
      },
      {
        sort: { _id: -1 },
        new: true,
      },
    )

    if (!updatedIframe) {
      const defaultIframe = new Iframe({
        src: src,
        style: style,
      })
      await defaultIframe.save()
    }

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (err) {
    console.error('Update iframe error:', err)
    return Response.json({ message: 'Błąd zapisu' }, { status: 500 })
  }
}
