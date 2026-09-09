import { UserCreateSchema } from '@/app/auth/definitions'
import { User } from '@/lib/models/user'
import bcrypt from 'bcryptjs'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export const GET = withAuth(async (request, { session }) => {
  const user = await User.findById(session.userId).select('name role').lean()

  if (!user) {
    return api.notFound('Użytkownik nie znaleziony')
  }

  return api.success({
    id: user._id,
    name: user.name,
    role: user.role || 'editor',
  })
})

export const POST = withAuth(
  async (request, { session }) => {
    const body = await request.json()
    const { name, password, role } = body

    const validatedFields = UserCreateSchema.safeParse({
      name,
      password,
      role: role || 'editor',
    })

    if (!validatedFields.success) {
      return api.badRequest(validatedFields.error.flatten().fieldErrors)
    }

    const { name: validatedName, password: validatedPassword, role: validatedRole } =
      validatedFields.data

    const existingUser = await User.findOne({ name: validatedName })
    if (existingUser) {
      return Response.json(
        { message: 'Użytkownik z podaną nazwą już istnieje. Użyj innej nazwy.' },
        { status: 409 },
      )
    }

    try {
      const hashedPassword = await bcrypt.hash(validatedPassword, 10)

      const newUser = new User({
        name: validatedName,
        password: hashedPassword,
        role: validatedRole || 'editor',
      })

      await newUser.save()

      await logAudit({
        userId: session.userId,
        action: 'CREATE',
        resource: 'User',
        resourceId: newUser._id.toString(),
        details: `Stworzono użytkownika: ${validatedName} z rolą: ${validatedRole}`,
      })

      return api.created('Użytkownik pomyślnie utworzony')
    } catch (error) {
      console.error('User POST error:', error)
      return api.serverError('Błąd serwera podczas tworzenia użytkownika')
    }
  },
  { adminOnly: true },
)
