import { verifySession } from '@/app/auth/session'
import { UserUpdateSchema } from '@/app/auth/definitions'
import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import bcrypt from 'bcryptjs'

export async function PATCH(request, { params }) {
  try {
    await connectToDB()
    const { id } = await params
    const session = await verifySession()

    if (!session) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    const body = await request.json()
    const { name, password } = body

    const validatedFields = UserUpdateSchema.safeParse({ name, password })

    if (!validatedFields.success) {
      return Response.json(
        { message: validatedFields.error.flatten().fieldErrors },
        { status: 400 }
      )
    }

    const updateData = {}
    if (name) updateData.name = name
    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })

    if (!updatedUser) {
      return Response.json({ message: 'Użytkownik nie znaleziony' }, { status: 404 })
    }

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (error) {
    console.error('PATCH error:', error)

    if (error.code === 11000) {
      return Response.json(
        { message: 'Nazwa użytkownika jest już zajęta' },
        { status: 409 }
      )
    }

    return Response.json(
      { message: 'Błąd serwera podczas aktualizacji' },
      { status: 500 }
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

    const deletedUser = await User.findByIdAndDelete(id)

    if (!deletedUser) {
      return Response.json({ message: 'Użytkownik nie znaleziony' }, { status: 404 })
    }

    return Response.json({ message: 'Użytkownik usunięty pomyślnie' }, { status: 200 })
  } catch (error) {
    console.error('DELETE error:', error)
    return Response.json({ message: 'Błąd serwera podczas usuwania' }, { status: 500 })
  }
}
