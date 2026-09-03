import { SubstitutionSchema } from '@/app/api/definitions'
import { Substitution } from '@/lib/models/substitution'
import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'

export async function GET() {
  await connectToDB()

  const substitutions = await Substitution.find()
    .sort({ date: -1, createdAt: -1 })
    .select('className teacher subject replacement room startTime endTime date createdAt')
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
      date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '',
      createdAt: item.createdAt
        ? new Date(item.createdAt).toLocaleString('pl-PL', {
            year: 'numeric',
            month: '2-digit',
            day: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '',
    })),
  )
}

export async function POST(request) {
  const session = await getSession()
  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

  const body = await request.json()
  const { className, teacher, subject, replacement, room, startTime, endTime, date } = body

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
    return Response.json({ message: validatedFields.error.flatten().fieldErrors }, { status: 400 })
  }

  try {
    const newSubstitution = new Substitution({
      ...validatedFields.data,
      date: date ? new Date(date) : new Date(),
      author: session.userId,
    })

    await newSubstitution.save()

    await logAudit({
      userId: session.userId,
      action: 'CREATE',
      resource: 'Substitution',
      resourceId: newSubstitution._id.toString(),
      details: `Utworzono zastępstwo dla klasy ${newSubstitution.className} (${newSubstitution.teacher})`,
    })

    return Response.json({ message: 'Zastępstwo pomyślnie utworzone' }, { status: 201 })
  } catch (error) {
    console.error('POST error:', error)
    return Response.json({ message: 'Błąd serwera podczas tworzenia zastępstwa' }, { status: 500 })
  }
}
