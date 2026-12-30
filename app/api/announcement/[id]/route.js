import { AnnouncementSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import mongoose from 'mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { parseDateOnly } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

const announcementTypeFilter = {
  $or: [{ type: 'announcement' }, { type: { $exists: false } }, { type: null }],
}

export const PATCH = withAuth(async (request, { params, session }) => {
  const { id } = await params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return api.badRequest('Nieprawidłowy identyfikator ogłoszenia')
  }

  const body = await request.json()
  const { title, content, priority, linkUrl, expiresAt } = body

  const validatedFields = AnnouncementSchema.safeParse({
    title,
    content,
    linkUrl,
    expiresAt: expiresAt ?? '',
  })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
  }

  const updatePayload = {
    title: validatedFields.data.title,
    content: validatedFields.data.content,
    linkUrl: validatedFields.data.linkUrl,
  }
  if (expiresAt !== undefined) {
    updatePayload.expiresAt = validatedFields.data.expiresAt
      ? parseDateOnly(validatedFields.data.expiresAt, true)
      : null
  }
  if (priority !== undefined) {
    updatePayload.priority = Number(priority)
  }

  const updatedAnnouncement = await Announcement.findOneAndUpdate(
    { _id: id, ...announcementTypeFilter },
    updatePayload,
    {
      new: true,
      runValidators: true,
    },
  )

  if (!updatedAnnouncement) {
    return api.notFound('Ogłoszenie nie znalezione')
  }

  await logAudit({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'Announcement',
    resourceId: id,
    details: `Zaktualizowano ogłoszenie: ${updatedAnnouncement.title}`,
  })

  return api.success({ message: 'Dane pomyślnie zaktualizowane' })
})

export const DELETE = withAuth(async (request, { params, session }) => {
  const { id } = await params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return api.badRequest('Nieprawidłowy identyfikator ogłoszenia')
  }

  const deletedAnnouncement = await Announcement.findOneAndDelete({
    _id: id,
    ...announcementTypeFilter,
  })

  if (!deletedAnnouncement) {
    return api.notFound('Ogłoszenie nie znalezione')
  }

  await logAudit({
    userId: session.userId,
    action: 'DELETE',
    resource: 'Announcement',
    resourceId: id,
    details: `Usunięto ogłoszenie: ${deletedAnnouncement.title}`,
  })

  return api.success({ message: 'Ogłoszenie usunięte pomyślnie' })
})
