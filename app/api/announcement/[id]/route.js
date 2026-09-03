import { AnnouncementSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'

export async function PATCH(request, { params }) {
  try {
    await connectToDB()
    const { id } = await params
    const session = await getSession()

    if (!session?.userId) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    const body = await request.json()
    const { title, content, priority } = body

    const validatedFields = AnnouncementSchema.safeParse({ title, content })

    if (!validatedFields.success) {
      return Response.json(
        { message: validatedFields.error.flatten().fieldErrors },
        { status: 400 },
      )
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
      return Response.json({ message: 'Ogłoszenie nie znalezione' }, { status: 404 })
    }

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'Announcement',
      resourceId: id,
      details: `Zaktualizowano ogłoszenie: ${updatedAnnouncement.title}`,
    })

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (error) {
    console.error('Announcement PATCH error:', error)
    return Response.json({ message: 'Błąd serwera podczas aktualizacji' }, { status: 500 })
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectToDB()
    const { id } = await params
    const session = await getSession()

    if (!session?.userId) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    const deletedAnnouncement = await Announcement.findByIdAndDelete(id)

    if (!deletedAnnouncement) {
      return Response.json({ message: 'Ogłoszenie nie znalezione' }, { status: 404 })
    }

    await logAudit({
      userId: session.userId,
      action: 'DELETE',
      resource: 'Announcement',
      resourceId: id,
      details: `Usunięto ogłoszenie: ${deletedAnnouncement.title}`,
    })

    return Response.json({ message: 'Ogłoszenie usunięte pomyślnie' }, { status: 200 })
  } catch (error) {
    console.error('Announcement DELETE error:', error)
    return Response.json({ message: 'Błąd serwera podczas usuwania' }, { status: 500 })
  }
}
