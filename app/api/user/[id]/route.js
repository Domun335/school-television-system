import { UserUpdateSchema } from '@/app/auth/definitions'
import { User } from '@/lib/models/user'
import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export const PATCH = withAuth(async (request, { params, session }) => {
  const { id } = await params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return api.badRequest('Nieprawidłowy identyfikator użytkownika')
  }

  const userRole = session.role

  if (userRole !== 'admin' && session.userId !== id) {
    return api.forbidden('Nie masz uprawnień do edycji tego użytkownika')
  }

  const body = await request.json()
  const { name, password, role } = body

  const validatedFields = UserUpdateSchema.safeParse({ name, password, role })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
  }

  const targetUser = await User.findById(id)
  if (!targetUser) {
    return api.notFound('Użytkownik nie znaleziony')
  }

  const updateData = {}
  if (validatedFields.data.name) updateData.name = validatedFields.data.name
  if (validatedFields.data.password) {
    updateData.password = await bcrypt.hash(validatedFields.data.password, 10)
  }
  if (validatedFields.data.role && userRole === 'admin') {
    const nextRole = validatedFields.data.role.toLowerCase()
    if (targetUser.role === 'admin' && nextRole !== 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' })
      if (adminCount <= 1) {
        return api.badRequest(
          'Nie można odebrać uprawnień jedynemu administratorowi w systemie',
        )
      }
    }
    updateData.role = nextRole
  }

  try {
    const updatedUser = await User.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    })

    if (!updatedUser) {
      return api.notFound('Użytkownik nie znaleziony')
    }

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'User',
      resourceId: id,
      details: `Zaktualizowano profil użytkownika: ${updatedUser.name}`,
    })

    return api.success({ message: 'Dane pomyślnie zaktualizowane' })
  } catch (error) {
    if (error.code === 11000) {
      return Response.json(
        { message: 'Nazwa użytkownika jest już zajęta' },
        { status: 409 },
      )
    }
    console.error('User PATCH error:', error)
    return api.serverError('Błąd serwera podczas aktualizacji')
  }
})

export const DELETE = withAuth(
  async (request, { params, session }) => {
    const { id } = await params
    if (!mongoose.Types.ObjectId.isValid(id)) {
      return api.badRequest('Nieprawidłowy identyfikator użytkownika')
    }

    if (session.userId === id) {
      return api.badRequest('Nie możesz usunąć swojego własnego konta')
    }

    const targetUser = await User.findById(id)
    if (!targetUser) {
      return api.notFound('Użytkownik nie znaleziony')
    }

    if (targetUser.role === 'admin') {
      const adminCount = await User.countDocuments({ role: 'admin' })
      if (adminCount <= 1) {
        return api.badRequest('Nie można usunąć jedynego administratora w systemie')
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

    return api.success({ message: 'Użytkownik usunięty pomyślnie' })
  },
  { adminOnly: true },
)
