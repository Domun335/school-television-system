import { connectToDB } from '@/lib/mongoose'
import { CenterContent } from '@/lib/models/centerContent'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { join, extname } from 'path'
import crypto from 'crypto'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

const uploadsDir = join(process.cwd(), 'public/uploads')

function generateFileName(ext) {
  return `${crypto.randomUUID()}${ext}`
}

export async function GET(request) {
  await connectToDB()

  const { searchParams } = new URL(request.url)
  const typ = searchParams.get('typ') || 'none'

  let content = await CenterContent.findOne({ typ }).lean()

  if (!content) {
    try {
      const defaultContent = new CenterContent({
        typ,
        path: '',
        timePerSlide: 10,
      })
      await defaultContent.save()
      content = defaultContent.toObject()
    } catch {
      content = (await CenterContent.findOne({ typ }).lean()) || {
        typ,
        path: '',
        timePerSlide: 10,
      }
    }
  }

  return api.success({
    id: content._id,
    path: content.path || '',
    typ: content.typ,
    timePerSlide: content.timePerSlide || 10,
  })
}

export const PATCH = withAuth(async (request, { session }) => {
  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const typ = formData.get('typ') || 'none'
    const timePerSlide = Number(formData.get('timePerSlide') || 10)

    if (!['none', 'presentation', 'image', 'video'].includes(typ)) {
      return api.badRequest('Nieprawidłowy typ treści')
    }

    const current = await CenterContent.findOne({ typ }).lean()
    let filePath = current?.path || ''

    await mkdir(uploadsDir, { recursive: true })

    if (file && typeof file !== 'string') {
      const ext = extname(file.name).toLowerCase()

      if (typ === 'video' && file.size > 200 * 1024 * 1024) {
        return api.badRequest('Plik wideo nie może przekraczać 200MB')
      }
      if (typ === 'presentation' && file.size > 25 * 1024 * 1024) {
        return api.badRequest('Plik prezentacji nie może przekraczać 25MB')
      }
      if (typ === 'image' && file.size > 15 * 1024 * 1024) {
        return api.badRequest('Obraz nie może przekraczać 15MB')
      }

      if (typ === 'presentation') {
        if (ext !== '.pdf' && file.type !== 'application/pdf') {
          return api.badRequest('Dozwolone są tylko pliki PDF dla prezentacji')
        }
      } else if (typ === 'image') {
        const allowedImg = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
        if (!allowedImg.includes(ext)) {
          return api.badRequest('Dozwolone formaty obrazów: JPG, PNG, WEBP, GIF, SVG')
        }
      } else if (typ === 'video') {
        const allowedVid = ['.mp4', '.webm', '.ogg']
        if (!allowedVid.includes(ext)) {
          return api.badRequest('Dozwolone formaty wideo: MP4, WEBM, OGG')
        }
      }

      if (filePath) {
        try {
          await unlink(join(process.cwd(), 'public', filePath))
        } catch {}
      }

      const buffer = Buffer.from(await file.arrayBuffer())
      const fileName = generateFileName(ext)
      const fileFullPath = join(uploadsDir, fileName)

      await writeFile(fileFullPath, buffer)
      filePath = `/uploads/${fileName}`
    }

    const updated = await CenterContent.findOneAndUpdate(
      { typ },
      {
        path: filePath,
        timePerSlide,
      },
      { upsert: true, new: true },
    )

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'CenterContent',
      resourceId: updated._id.toString(),
      details: `Zaktualizowano treść centralną dla typu: ${typ}`,
    })

    return api.success({
      message: `Zaktualizowano ustawienia dla: ${typ}`,
    })
  } catch (err) {
    console.error('CenterContent PATCH error:', err)
    return api.serverError('Błąd zapisu pliku')
  }
})
