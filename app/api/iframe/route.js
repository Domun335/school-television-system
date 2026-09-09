import { IframeSchema } from '@/app/api/definitions'
import { Iframe } from '@/lib/models/iframe'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import { transformEmbedUrl } from '@/lib/embedHelper'
import { rateLimit } from '@/lib/rateLimit'
import * as api from '@/lib/api/apiResponse'

export async function GET() {
  try {
    await connectToDB()

    const iframe = await Iframe.findOne().sort({ _id: -1 }).select('src style').lean()

    return api.success({
      id: iframe?._id || null,
      src: iframe?.src || '',
      style: iframe?.style || '',
    })
  } catch (err) {
    console.error('Get iframe error:', err)
    return api.serverError('Błąd pobierania danych iframe')
  }
}

export const PATCH = withAuth(async (request, { session }) => {
  const rateCheck = rateLimit(`iframe_patch:${session.userId}`, 30, 60000)
  if (!rateCheck.success) {
    return api.badRequest({ message: 'Zbyt wiele żądań. Odczekaj chwilę.' })
  }

  const body = await request.json()
  let { src, style } = body

  if (typeof src === 'string') {
    src = transformEmbedUrl(src)
  }

  const validatedFields = IframeSchema.safeParse({ src: src || '', style: style || '' })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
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

    return api.success({
      message: 'Dane iframe pomyślnie zaktualizowane',
      src: updatedIframe.src,
      style: updatedIframe.style,
    })
  } catch (err) {
    console.error('Update iframe error:', err)
    return api.serverError('Błąd zapisu danych iframe')
  }
})
