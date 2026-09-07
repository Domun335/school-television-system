import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { CenterContent } from '@/lib/models/centerContent'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { join, extname } from 'path'
import crypto from 'crypto'
import { logAudit } from '@/lib/models/auditLog'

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

  return Response.json({
    id: content._id,
    path: content.path || '',
    typ: content.typ,
    timePerSlide: content.timePerSlide || 10,
  })
}

export async function PATCH(request) {
  const session = await getSession()

  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const typ = formData.get('typ') || 'none'
    const timePerSlide = Number(formData.get('timePerSlide') || 10)

    if (!['none', 'presentation', 'image', 'video'].includes(typ)) {
      return Response.json({ message: 'Nieprawidłowy typ treści' }, { status: 400 })
    }

    const current = await CenterContent.findOne({ typ }).lean()
    let filePath = current?.path || ''

    await mkdir(uploadsDir, { recursive: true })

    if (file && typeof file !== 'string') {
      const ext = extname(file.name).toLowerCase()

      if (typ === 'video' && file.size > 200 * 1024 * 1024) {
        return Response.json({ message: 'Plik wideo nie może przekraczać 200MB' }, { status: 400 })
      }
      if (typ === 'presentation' && file.size > 25 * 1024 * 1024) {
        return Response.json(
          { message: 'Plik prezentacji nie może przekraczać 25MB' },
          { status: 400 },
        )
      }
      if (typ === 'image' && file.size > 15 * 1024 * 1024) {
        return Response.json({ message: 'Obraz nie może przekraczać 15MB' }, { status: 400 })
      }

      if (typ === 'presentation') {
        if (ext !== '.pdf' && file.type !== 'application/pdf') {
          return Response.json(
            { message: 'Dozwolone są tylko pliki PDF dla prezentacji' },
            { status: 400 },
          )
        }
      } else if (typ === 'image') {
        const allowedImg = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
        if (!allowedImg.includes(ext)) {
          return Response.json(
            { message: 'Dozwolone formaty obrazów: JPG, PNG, WEBP, GIF, SVG' },
            { status: 400 },
          )
        }
      } else if (typ === 'video') {
        const allowedVid = ['.mp4', '.webm', '.ogg']
        if (!allowedVid.includes(ext)) {
          return Response.json(
            { message: 'Dozwolone formaty wideo: MP4, WEBM, OGG' },
            { status: 400 },
          )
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

    return Response.json({
      message: `Zaktualizowano ustawienia dla: ${typ}`,
    })
  } catch (err) {
    console.error('CenterContent PATCH error:', err)
    return Response.json({ message: 'Błąd zapisu pliku' }, { status: 500 })
  }
}
