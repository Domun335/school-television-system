import { UserCreateSchema } from '@/app/auth/definitions'
import { verifySession, deleteSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import bcrypt from 'bcryptjs'

export async function GET() {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()
  const user = await User.findById(session.userId).select('name').lean()

  if (!user) {
    deleteSession()

    return Response.json({ message: 'Użytkownik nie znaleziony' }, { status: 404 })
  }

  return Response.json({
    id: user._id,
    name: user.name,
  })
}

export async function POST(request) {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  const body = await request.json()
  const { name, password } = body

  const validatedFields = UserCreateSchema.safeParse({
    name,
    password,
  })

  if (!validatedFields.success) {
    return Response.json(
      { message: validatedFields.error.flatten().fieldErrors },
      { status: 400 },
    )
  }

  const { name: validatedName, password: validatedPassword } = validatedFields.data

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
    })

    await newUser.save()

    return Response.json({ message: 'Użytkownik pomyślnie utworzony' }, { status: 201 })
  } catch (error) {
    console.error('POST error:', error)
    return Response.json(
      { message: 'Błąd serwera podczas tworzenia użytkownika' },
      { status: 500 },
    )
  }
}
