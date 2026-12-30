import { AnnouncementSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { formatDate, parseDateOnly, toDateInputValue } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export async function GET() {
  await connectToDB()

  const now = new Date()
  const announcements = await Announcement.find({
    $or: [{ type: 'announcement' }, { type: { $exists: false } }, { type: null }],
  })
    .sort({ priority: -1, createdAt: -1 })
    .select('title content createdAt priority linkUrl expiresAt')
    .lean()

  return api.success(
    announcements.map((item) => ({
      id: item._id,
      title: item.title,
      content: item.content,
      priority: item.priority || 0,
      linkUrl: item.linkUrl || '',
      expiresAt: item.expiresAt ? toDateInputValue(item.expiresAt) : '',
      isExpired: Boolean(item.expiresAt && new Date(item.expiresAt) < now),
      createdAt: formatDate(item.createdAt),
    })),
  )
}

export const POST = withAuth(async (request, { session }) => {
  const body = await request.json()
  const { title, content, priority, linkUrl, expiresAt } = body

  const validatedFields = AnnouncementSchema.safeParse({
    title,
    content,
    linkUrl,
    expiresAt: expiresAt || '',
  })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
  }

  const parsedExpiresAt = validatedFields.data.expiresAt
    ? parseDateOnly(validatedFields.data.expiresAt, true)
    : null

  try {
    const announcementData = {
      title: validatedFields.data.title,
      content: validatedFields.data.content,
      linkUrl: validatedFields.data.linkUrl,
      expiresAt: parsedExpiresAt,
      type: 'announcement',
      priority: priority ? Number(priority) : 0,
      author: session.userId,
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

    return api.created('Ogłoszenie pomyślnie utworzone')
  } catch (error) {
    console.error('Announcement POST error:', error)
    return api.serverError('Błąd serwera podczas tworzenia ogłoszenia')
  }
})

export const DELETE = withAuth(async (request, { session }) => {
  const { searchParams } = new URL(request.url)
  const scope = searchParams.get('scope')

  if (scope !== 'expired') {
    return api.badRequest('Nieprawidłowy zakres usuwania (dozwolone: expired)')
  }

  try {
    const result = await Announcement.deleteMany({
      $and: [
        { $or: [{ type: 'announcement' }, { type: { $exists: false } }, { type: null }] },
        { expiresAt: { $ne: null, $lt: new Date() } },
      ],
    })
    const deletedCount = result.deletedCount || 0

    await logAudit({
      userId: session.userId,
      action: 'DELETE',
      resource: 'Announcement',
      details: `Usunięto wygasłe ogłoszenia (${deletedCount})`,
    })

    return api.success({
      message: `Usunięto ${deletedCount} wygasłych ogłoszeń`,
      deletedCount,
    })
  } catch (error) {
    console.error('Announcement bulk DELETE error:', error)
    return api.serverError('Błąd podczas usuwania wygasłych ogłoszeń')
  }
})
