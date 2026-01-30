import { AnnouncementSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'

export async function GET() {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  const announcement = await Announcement.find().select('title content createdAt').lean()

  return Response.json(
    announcement.map((item) => ({
      id: item._id,
      title: item.title,
      content: item.content,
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

  const body = await request.json()
  const { title, content } = body

  const validatedFields = AnnouncementSchema.safeParse({
    title,
    content,
  })

  if (!validatedFields.success) {
    return Response.json(
      { message: validatedFields.error.flatten().fieldErrors },
      { status: 400 },
    )
  }

  try {
    const newAnnouncement = new Announcement(validatedFields.data)

    await newAnnouncement.save()

    return Response.json({ message: 'Ogłoszenie pomyślnie utworzona' }, { status: 201 })
  } catch (error) {
    console.error('POST error:', error)
    return Response.json(
      { message: 'Błąd serwera podczas tworzenia ogłoszenia' },
      { status: 500 },
    )
  }
}
