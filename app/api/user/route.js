import { UserCreateSchema } from '@/app/auth/definitions'
import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import bcrypt from 'bcryptjs'
import { logAudit } from '@/lib/models/auditLog'

export async function GET() {
  const session = await getSession()
  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()
  const user = await User.findById(session.userId).select('name role').lean()

  if (!user) {
    return Response.json({ message: 'Użytkownik nie znaleziony' }, { status: 404 })
  }

  return Response.json({
    id: user._id,
    name: user.name,
    role: user.role || 'editor',
  })
}

export async function POST(request) {
  const session = await getSession()
  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  if (session.role !== 'admin') {
    return Response.json(
      { message: 'Tylko administrator może tworzyć nowych użytkowników' },
      { status: 403 },
    )
  }

  await connectToDB()

  const body = await request.json()
  const { name, password, role } = body

  const validatedFields = UserCreateSchema.safeParse({
    name,
    password,
    role: role || 'editor',
  })

  if (!validatedFields.success) {
    return Response.json(
      { message: validatedFields.error.flatten().fieldErrors },
      { status: 400 },
    )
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

    return Response.json({ message: 'Użytkownik pomyślnie utworzony' }, { status: 201 })
  } catch (error) {
    console.error('User POST error:', error)
    return Response.json(
      { message: 'Błąd serwera podczas tworzenia użytkownika' },
      { status: 500 },
    )
  }
}
