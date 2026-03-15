import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { Gallery } from '@/lib/models/gallery'
import { writeFile, unlink, mkdir } from 'fs/promises'
import { join } from 'path'
import crypto from 'crypto'

export async function GET() {
  await connectToDB()

  const images = await Gallery.find()
    .sort({ createdAt: -1 })
    .select('title path createdAt')
    .lean()

  return Response.json(
    images.map((item) => ({
      id: item._id,
      title: item.title,
      path: item.path,
      createdAt: item.createdAt.toLocaleString('pl-PL', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    })),
  )
}

export async function POST(request) {
  const session = await verifySession()

  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  try {
    const formData = await request.formData()

    const file = formData.get('file')
    const title = formData.get('title') || ''

    if (!file || typeof file === 'string') {
      return Response.json({ message: 'Brak pliku' }, { status: 400 })
    }

    const bytes = await file.arrayBuffer()
    const buffer = Buffer.from(bytes)

    const fileName = `${crypto.randomUUID()}-${file.name}`
    const relativePath = `/uploads/gallery/${fileName}`

    await mkdir(join(process.cwd(), 'public/uploads/gallery'), {
      recursive: true,
    })

    await writeFile(join(process.cwd(), 'public', relativePath), buffer)

    const image = await Gallery({
      title,
      path: relativePath,
    })

    await image.save()

    return Response.json({ message: 'Obraz pomyślnie dodany' }, { status: 201 })
  } catch (error) {
    console.error('POST error:', error)
    return Response.json(
      { message: 'Błąd serwera podczas dodawnia obrazu' },
      { status: 500 },
    )
  }
}

export async function DELETE(request) {
  const session = await verifySession()

  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  try {
    const { id } = await request.json()

    const image = await Gallery.findById(id).select('path').lean()

    if (!image) {
      return Response.json({ message: 'Nie znaleziono' }, { status: 404 })
    }

    if (image.path) {
      try {
        await unlink(join(process.cwd(), 'public', image.path))
      } catch {
        console.log('Plik już nie istniał')
      }
    }

    await Gallery.findByIdAndDelete(id)

    return Response.json({ message: 'Usunięto obraz' })
  } catch (err) {
    console.error('Delete gallery error:', err)

    return Response.json({ message: 'Błąd usuwania' }, { status: 500 })
  }
}
