import { getSession } from '@/app/auth/session'
import { NewsSchema } from '@/app/api/definitions'
import { connectToDB } from '@/lib/mongoose'
import { Announcement } from '@/lib/models/announcement'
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
    const { title, content } = body

    const validatedFields = NewsSchema.safeParse({ title, content })

    if (!validatedFields.success) {
      return Response.json(
        { message: validatedFields.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const updatedNews = await Announcement.findByIdAndUpdate(id, validatedFields.data, {
      new: true,
      runValidators: true,
    })

    if (!updatedNews) {
      return Response.json({ message: 'Wiadomość nie znaleziona' }, { status: 404 })
    }

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'NewsTicker',
      resourceId: id,
      details: `Zaktualizowano wiadomość paska: ${updatedNews.title}`,
    })

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (error) {
    console.error('News PATCH error:', error)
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
    const session = await getSession()

    if (!session?.userId) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    const deletedNews = await Announcement.findByIdAndDelete(id)

    if (!deletedNews) {
      return Response.json({ message: 'Wiadomość nie znaleziona' }, { status: 404 })
    }

    await logAudit({
      userId: session.userId,
      action: 'DELETE',
      resource: 'NewsTicker',
      resourceId: id,
      details: `Usunięto wiadomość paska: ${deletedNews.title}`,
    })

    return Response.json({ message: 'Wiadomość usunięta pomyślnie' }, { status: 200 })
  } catch (error) {
    console.error('News DELETE error:', error)
    return Response.json({ message: 'Błąd serwera podczas usuwania' }, { status: 500 })
  }
}
