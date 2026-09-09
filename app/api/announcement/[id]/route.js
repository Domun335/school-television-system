import { AnnouncementSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export const PATCH = withAuth(async (request, { params, session }) => {
  const { id } = await params
  const body = await request.json()
  const { title, content, priority, linkUrl } = body

  const validatedFields = AnnouncementSchema.safeParse({ title, content, linkUrl })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
  }

  const updatePayload = { ...validatedFields.data }
  if (priority !== undefined) {
    updatePayload.priority = Number(priority)
  }

  const updatedAnnouncement = await Announcement.findByIdAndUpdate(id, updatePayload, {
    new: true,
    runValidators: true,
  })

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

  const deletedAnnouncement = await Announcement.findByIdAndDelete(id)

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
