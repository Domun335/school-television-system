import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { Gallery } from '@/lib/models/gallery'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { join, extname } from 'path'
import crypto from 'crypto'
import { logAudit } from '@/lib/models/auditLog'

const uploadsGalleryDir = join(process.cwd(), 'public/uploads/gallery')

export async function GET() {
  await connectToDB()

  const images = await Gallery.find().sort({ createdAt: -1 }).select('title path createdAt').lean()

  return Response.json(
    images.map((item) => ({
      id: item._id,
      title: item.title,
      path: item.path,
      createdAt: item.createdAt
        ? new Date(item.createdAt).toLocaleString('pl-PL', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '',
    })),
  )
}

export async function POST(request) {
  const session = await getSession()

  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  try {
    const formData = await request.formData()

    const file = formData.get('file')
    const title = (formData.get('title') || '').toString().trim()

    if (!file || typeof file === 'string') {
      return Response.json({ message: 'Brak pliku' }, { status: 400 })
    }

    if (file.size > 15 * 1024 * 1024) {
      return Response.json({ message: 'Rozmiar obrazu nie może przekraczać 15MB' }, { status: 400 })
    }

    const ext = extname(file.name).toLowerCase()
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
    if (!allowedExtensions.includes(ext) || !file.type.startsWith('image/')) {
      return Response.json(
        { message: 'Dozwolone są tylko pliki graficzne (JPG, PNG, WEBP, GIF, SVG)' },
        { status: 400 },
      )
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const safeBaseName = file.name.replace(/[^a-zA-Z0-9.-]/g, '_')
    const fileName = `${crypto.randomUUID()}-${safeBaseName}`
    const relativePath = `/uploads/gallery/${fileName}`

    await mkdir(uploadsGalleryDir, { recursive: true })
    await writeFile(join(process.cwd(), 'public', relativePath), buffer)

    const image = new Gallery({
      title,
      path: relativePath,
    })

    await image.save()

    await logAudit({
      userId: session.userId,
      action: 'CREATE',
      resource: 'Gallery',
      resourceId: image._id.toString(),
      details: `Dodano obraz do galerii: ${title || fileName}`,
    })

    return Response.json({ message: 'Obraz pomyślnie dodany' }, { status: 201 })
  } catch (error) {
    console.error('Gallery POST error:', error)
    return Response.json({ message: 'Błąd serwera podczas dodawania obrazu' }, { status: 500 })
  }
}

export async function DELETE(request) {
  const session = await getSession()

  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  try {
    const { id } = await request.json()

    const image = await Gallery.findById(id).select('path title').lean()

    if (!image) {
      return Response.json({ message: 'Nie znaleziono' }, { status: 404 })
    }

    if (image.path) {
      try {
        await unlink(join(process.cwd(), 'public', image.path))
      } catch {}
    }

    await Gallery.findByIdAndDelete(id)

    await logAudit({
      userId: session.userId,
      action: 'DELETE',
      resource: 'Gallery',
      resourceId: id,
      details: `Usunięto obraz z galerii: ${image.title || image.path}`,
    })

    return Response.json({ message: 'Usunięto obraz' })
  } catch (err) {
    console.error('Delete gallery error:', err)
    return Response.json({ message: 'Błąd usuwania' }, { status: 500 })
  }
}
