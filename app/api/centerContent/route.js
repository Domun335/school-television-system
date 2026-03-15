import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { CenterContent } from '@/lib/models/centerContent'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { join, extname } from 'path'
import crypto from 'crypto'

const uploadsDir = join(process.cwd(), 'public/uploads')

function generateFileName(ext) {
  return `${crypto.randomUUID()}${ext}`
}

export async function GET(request) {
  await connectToDB()

  const { searchParams } = new URL(request.url)
  const typ = searchParams.get('typ') || 'none'

  const content = await CenterContent.findOne({ typ }).lean()

  if (!content) {
    const defultContent = new CenterContent({
      typ,
      path: '',
      timePerSlide: 0,
    })
    defultContent.save()
  }

  return Response.json({
    id: content._id,
    path: content.path,
    typ: content.typ,
    timePerSlide: content.timePerSlide,
  })
}

export async function PATCH(request) {
  const session = await verifySession()

  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  try {
    const formData = await request.formData()
    const file = formData.get('file')
    const typ = formData.get('typ')
    const timePerSlide = Number(formData.get('timePerSlide') || 0)

    const current = await CenterContent.findOne({ typ }).lean()
    let filePath = current?.path || ''

    await mkdir(uploadsDir, { recursive: true })

    if (file && typeof file !== 'string') {
      const ext = extname(file.name).toLowerCase()

      if (ext !== '.pdf' && typ === 'presentation') {
        return Response.json({ message: 'Dozwolone są tylko pliki PDF' }, { status: 400 })
      }

      if (file.type !== 'application/pdf' && typ === 'presentation') {
        return Response.json({ message: 'Nieprawidłowy typ pliku' }, { status: 400 })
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

    await CenterContent.findOneAndUpdate(
      { typ },
      {
        path: filePath,
        timePerSlide,
      },
      { upsert: true },
    )

    return Response.json({
      message: `Zaktualizowano ustawienia dla: ${typ}`,
    })
  } catch (err) {
    console.error(err)

    return Response.json({ message: 'Błąd zapisu pliku' }, { status: 500 })
  }
}
