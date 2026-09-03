import { IframeSchema } from '@/app/api/definitions'
import { getSession } from '@/app/auth/session'
import { Iframe } from '@/lib/models/iframe'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'

export async function GET() {
  await connectToDB()

  const iframe = await Iframe.findOne().sort({ _id: -1 }).select('src style').lean()

  return Response.json({
    id: iframe?._id || null,
    src: iframe?.src || '',
    style: iframe?.style || '',
  })
}

export async function PATCH(request) {
  const session = await getSession()
  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  const body = await request.json()
  let { src, style } = body

  if (typeof src === 'string') {
    src = src.trim()
    const match = src.match(/src=["']([^"']+)["']/i)
    if (match) {
      src = match[1].trim()
    }
    if (src && !/^https?:\/\//i.test(src) && /^[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(src)) {
      src = `https://${src}`
    }
  }

  const validatedFields = IframeSchema.safeParse({ src: src || '', style: style || '' })

  if (!validatedFields.success) {
    return Response.json({ message: validatedFields.error.flatten().fieldErrors }, { status: 400 })
  }

  try {
    const updatedIframe = await Iframe.findOneAndUpdate(
      {},
      {
        $set: {
          src: validatedFields.data.src,
          style: validatedFields.data.style || '',
        },
      },
      {
        sort: { _id: -1 },
        new: true,
        upsert: true,
      },
    )

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'Iframe',
      resourceId: updatedIframe?._id ? updatedIframe._id.toString() : 'global',
      details: `Zaktualizowano iframe: ${validatedFields.data.src || '(wyczyszczono)'}`,
    })

    return Response.json(
      {
        message: 'Dane iframe pomyślnie zaktualizowane',
        src: updatedIframe.src,
        style: updatedIframe.style,
      },
      { status: 200 },
    )
  } catch (err) {
    console.error('Update iframe error:', err)
    return Response.json({ message: 'Błąd zapisu danych iframe' }, { status: 500 })
  }
}
