import { getSession } from '@/app/auth/session'
import { UserUpdateSchema } from '@/app/auth/definitions'
import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import bcrypt from 'bcryptjs'
import { logAudit } from '@/lib/models/auditLog'

export async function PATCH(request, { params }) {
  try {
    await connectToDB()
    const { id } = await params
    const session = await getSession()
    const userRole = session?.role

    if (!session?.userId) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    if (userRole !== 'admin' && session.userId !== id) {
      return Response.json(
        { message: 'Nie masz uprawnień do edycji tego użytkownika' },
        { status: 403 },
      )
    }

    const body = await request.json()
    const { name, password, role } = body

    const validatedFields = UserUpdateSchema.safeParse({ name, password, role })

    if (!validatedFields.success) {
      return Response.json(
        { message: validatedFields.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const updateData = {}
    if (name) updateData.name = name
    if (password) {
      updateData.password = await bcrypt.hash(password, 10)
    }
    if (role && userRole === 'admin') {
      updateData.role = role.toLowerCase()
    }

    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })

    if (!updatedUser) {
      return Response.json({ message: 'Użytkownik nie znaleziony' }, { status: 404 })
    }

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'User',
      resourceId: id,
      details: `Zaktualizowano profil użytkownika: ${updatedUser.name}`,
    })

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (error) {
    console.error('User PATCH error:', error)

    if (error.code === 11000) {
      return Response.json(
        { message: 'Nazwa użytkownika jest już zajęta' },
        { status: 409 },
      )
    }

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
    const userRole = session?.role

    if (!session?.userId) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    if (userRole !== 'admin') {
      return Response.json(
        { message: 'Tylko administrator może usuwać użytkowników' },
        { status: 403 },
      )
    }

    if (session.userId === id) {
      return Response.json(
        { message: 'Nie możesz usunąć swojego własnego konta' },
        { status: 400 },
      )
    }

    const targetUser = await User.findById(id)
    if (!targetUser) {
      return Response.json({ message: 'Użytkownik nie znaleziony' }, { status: 404 })
    }

    if (targetUser.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' })
      if (adminCount <= 1) {
        return Response.json(
          { message: 'Nie można usunąć jedynego administratora w systemie' },
          { status: 400 },
        )
      }
    }

    await User.findByIdAndDelete(id)

    await logAudit({
      userId: session.userId,
      action: 'DELETE',
      resource: 'User',
      resourceId: id,
      details: `Usunięto użytkownika: ${targetUser.name}`,
    })

    return Response.json({ message: 'Użytkownik usunięty pomyślnie' }, { status: 200 })
  } catch (error) {
    console.error('User DELETE error:', error)
    return Response.json({ message: 'Błąd serwera podczas usuwania' }, { status: 500 })
  }
}
