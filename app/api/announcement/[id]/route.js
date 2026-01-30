import { AnnouncementSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'

export async function PATCH(request, { params }) {
  try {
    await connectToDB()
    const { id } = await params
    const session = await verifySession()

    if (!session) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    const body = await request.json()
    const { title, content } = body

    const validatedFields = AnnouncementSchema.safeParse({ title, content })

    if (!validatedFields.success) {
      return Response.json(
        { message: validatedFields.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const updatedAnnouncement = await Announcement.findByIdAndUpdate(
      id,
      validatedFields.data,
      {
        new: true,
        runValidators: true,
      },
    )

    if (!updatedAnnouncement) {
      return Response.json({ message: 'Ogłoszenie nie znalezione' }, { status: 404 })
    }

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (error) {
    console.error('PATCH error:', error)

    return Response.json(
      { message: 'Błąd serwera podczas aktualizacji' },
      { status: 500 },
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectToDB()
    const { id } = await params
    const session = await verifySession()

    if (!session) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    const deletedAnnouncement = await Announcement.findByIdAndDelete(id)

    if (!deletedAnnouncement) {
      return Response.json({ message: 'Ogłoszenie nie znalezione' }, { status: 404 })
    }

    return Response.json({ message: 'Ogłoszenie usunięte pomyślnie' }, { status: 200 })
  } catch (error) {
    console.error('DELETE error:', error)
    return Response.json({ message: 'Błąd serwera podczas usuwania' }, { status: 500 })
  }
}
