import { verifySession } from '@/app/auth/session'
import { NewsSchema } from '@/app/api/definitions'
import { connectToDB } from '@/lib/mongoose'
import { News } from '@/lib/models/news'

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

    const validatedFields = NewsSchema.safeParse({ title, content })

    if (!validatedFields.success) {
      return Response.json(
        { message: validatedFields.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const updatedNews = await News.findByIdAndUpdate(id, validatedFields.data, {
      new: true,
      runValidators: true,
    })

    if (!updatedNews) {
      return Response.json({ message: 'Wiadomość nie znaleziona' }, { status: 404 })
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

    const deletedNews = await News.findByIdAndDelete(id)

    if (!deletedNews) {
      return Response.json({ message: 'Wiadomość nie znaleziona' }, { status: 404 })
    }

    return Response.json({ message: 'Wiadomość usunięta pomyślnie' }, { status: 200 })
  } catch (error) {
    console.error('DELETE error:', error)
    return Response.json({ message: 'Błąd serwera podczas usuwania' }, { status: 500 })
  }
}
