import { SubstitutionSchema } from '@/app/api/definitions'
import { Substitution } from '@/lib/models/substitution'
import { verifySession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'

export async function GET() {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  const substitutions = await Substitution.find()
    .select('className teacher subject replacement room startTime endTime createdAt')
    .lean()

  return Response.json(
    substitutions.map((item) => ({
      id: item._id,
      className: item.className,
      teacher: item.teacher,
      subject: item.subject,
      replacement: item.replacement,
      room: item.room,
      startTime: item.startTime,
      endTime: item.endTime,
      createdAt: item.createdAt.toLocaleString('pl-PL', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      }),
    })),
  )
}

export async function POST(request) {
  const session = await verifySession()
  if (!session) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  const body = await request.json()
  const { className, teacher, subject, replacement, room, startTime, endTime } = body

  const validatedFields = SubstitutionSchema.safeParse({
    className,
    teacher,
    subject,
    replacement,
    room,
    startTime,
    endTime,
  })

  if (!validatedFields.success) {
    return Response.json(
      { message: validatedFields.error.flatten().fieldErrors },
      { status: 400 },
    )
  }

  try {
    const newSubstitution = new Substitution(validatedFields.data)

    await newSubstitution.save()

    return Response.json({ message: 'Zastępstwo pomyślnie utworzone' }, { status: 201 })
  } catch (error) {
    console.error('POST error:', error)
    return Response.json(
      { message: 'Błąd serwera podczas tworzenia zastępstwa' },
      { status: 500 },
    )
  }
}
