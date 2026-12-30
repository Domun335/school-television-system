import { NewsSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import mongoose from 'mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export const PATCH = withAuth(async (request, { params, session }) => {
  const { id } = await params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return api.badRequest('Nieprawidłowy identyfikator wiadomości')
  }

  const body = await request.json()
  const { title, content } = body

  const validatedFields = NewsSchema.safeParse({ title, content })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
  }

  const updatedNews = await Announcement.findOneAndUpdate(
    { _id: id, type: 'ticker' },
    validatedFields.data,
    {
      new: true,
      runValidators: true,
    },
  )

  if (!updatedNews) {
    return api.notFound('Wiadomość nie znaleziona')
  }

  await logAudit({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'NewsTicker',
    resourceId: id,
    details: `Zaktualizowano wiadomość paska: ${updatedNews.title}`,
  })

  return api.success({ message: 'Dane pomyślnie zaktualizowane' })
})

export const DELETE = withAuth(async (request, { params, session }) => {
  const { id } = await params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return api.badRequest('Nieprawidłowy identyfikator wiadomości')
  }

  const deletedNews = await Announcement.findOneAndDelete({ _id: id, type: 'ticker' })

  if (!deletedNews) {
    return api.notFound('Wiadomość nie znaleziona')
  }

  await logAudit({
    userId: session.userId,
    action: 'DELETE',
    resource: 'NewsTicker',
    resourceId: id,
    details: `Usunięto wiadomość paska: ${deletedNews.title}`,
  })

  return api.success({ message: 'Wiadomość usunięta pomyślnie' })
})
