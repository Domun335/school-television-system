import { AnnouncementSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'

export async function GET() {
  await connectToDB()

  const announcements = await Announcement.find({
    $or: [{ type: 'announcement' }, { type: { $exists: false } }, { type: null }],
  })
    .sort({ priority: -1, createdAt: -1 })
    .select('title content createdAt priority')
    .lean()

  return Response.json(
    announcements.map((item) => ({
      id: item._id,
      title: item.title,
      content: item.content,
      priority: item.priority || 0,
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

  const body = await request.json()
  const { title, content, priority } = body

  const validatedFields = AnnouncementSchema.safeParse({
    title,
    content,
  })

  if (!validatedFields.success) {
    return Response.json({ message: validatedFields.error.flatten().fieldErrors }, { status: 400 })
  }

  try {
    const announcementData = {
      ...validatedFields.data,
      type: 'announcement',
      priority: priority ? Number(priority) : 0,
    }

    if (session.userId) {
      announcementData.author = session.userId
    }

    const newAnnouncement = new Announcement(announcementData)
    await newAnnouncement.save()

    await logAudit({
      userId: session.userId,
      action: 'CREATE',
      resource: 'Announcement',
      resourceId: newAnnouncement._id.toString(),
      details: `Utworzono ogłoszenie: ${newAnnouncement.title}`,
    })

    return Response.json({ message: 'Ogłoszenie pomyślnie utworzone' }, { status: 201 })
  } catch (error) {
    console.error('Announcement POST error:', error)
    return Response.json({ message: 'Błąd serwera podczas tworzenia ogłoszenia' }, { status: 500 })
  }
}
