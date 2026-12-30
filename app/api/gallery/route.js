import { connectToDB } from '@/lib/mongoose'
import { Gallery } from '@/lib/models/gallery'
import mongoose from 'mongoose'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { join, extname } from 'path'
import crypto from 'crypto'
import { logAudit } from '@/lib/models/auditLog'
import { formatDate } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

const uploadsGalleryDir = join(process.cwd(), 'public/uploads/gallery')

export async function GET() {
  await connectToDB()

  const images = await Gallery.find().sort({ createdAt: -1 }).select('title path createdAt').lean()

  return api.success(
    images.map((item) => ({
      id: item._id,
      title: item.title,
      path: item.path,
      createdAt: formatDate(item.createdAt),
    })),
  )
}

export const POST = withAuth(async (request, { session }) => {
  try {
    const formData = await request.formData()

    const file = formData.get('file')
    const title = (formData.get('title') || '').toString().trim()

    if (!file || typeof file === 'string') {
      return api.badRequest('Brak pliku')
    }

    if (file.size > 15 * 1024 * 1024) {
      return api.badRequest('Rozmiar obrazu nie może przekraczać 15MB')
    }

    const ext = extname(file.name).toLowerCase()
    const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.svg']
    if (!allowedExtensions.includes(ext) || !file.type.startsWith('image/')) {
      return api.badRequest('Dozwolone są tylko pliki graficzne (JPG, PNG, WEBP, GIF, SVG)')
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

    return api.created('Obraz pomyślnie dodany')
  } catch (error) {
    console.error('Gallery POST error:', error)
    return api.serverError('Błąd serwera podczas dodawania obrazu')
  }
})

export const DELETE = withAuth(async (request, { session }) => {
  try {
    const { id } = await request.json()
    if (!id || !mongoose.Types.ObjectId.isValid(id)) {
      return api.badRequest('Nieprawidłowy identyfikator obrazu')
    }

    const image = await Gallery.findById(id).select('path title').lean()

    if (!image) {
      return api.notFound('Nie znaleziono')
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

    return api.success({ message: 'Usunięto obraz' })
  } catch (err) {
    console.error('Delete gallery error:', err)
    return api.serverError('Błąd usuwania')
  }
})
