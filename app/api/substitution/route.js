import { SubstitutionSchema } from '@/app/api/definitions'
import { Substitution } from '@/lib/models/substitution'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { formatDate } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export async function GET() {
  await connectToDB()

  const substitutions = await Substitution.find()
    .sort({ date: -1, createdAt: -1 })
    .select('className teacher subject replacement room startTime endTime lessonNumber note date createdAt')
    .lean()

  return api.success(
    substitutions.map((item) => ({
      id: item._id,
      className: item.className,
      teacher: item.teacher,
      subject: item.subject,
      replacement: item.replacement,
      room: item.room,
      startTime: item.startTime,
      endTime: item.endTime,
      lessonNumber: item.lessonNumber ?? null,
      note: item.note || '',
      date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '',
      createdAt: formatDate(item.createdAt),
    })),
  )
}

export const POST = withAuth(async (request, { session }) => {
  const body = await request.json()
  const { className, teacher, subject, replacement, room, startTime, endTime, lessonNumber, note, date } = body

  const validatedFields = SubstitutionSchema.safeParse({
    className,
    teacher,
    subject,
    replacement,
    room,
    startTime,
    endTime,
    lessonNumber,
    note,
  })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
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

    return api.created('Zastępstwo pomyślnie utworzone')
  } catch (error) {
    console.error('Substitution POST error:', error)
    return api.serverError('Błąd serwera podczas tworzenia zastępstwa')
  }
})
