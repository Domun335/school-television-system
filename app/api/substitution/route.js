import { SubstitutionSchema } from '@/app/api/definitions'
import { Substitution } from '@/lib/models/substitution'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { formatDate, getStartOfToday, parseDateOnly, toDateInputValue } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export async function GET() {
  await connectToDB()

  const startOfToday = getStartOfToday()
  const substitutions = await Substitution.find()
    .sort({ date: -1, lessonNumber: 1, startTime: 1, createdAt: -1 })
    .select('className teacher subject replacement room startTime endTime lessonNumber note date createdAt')
    .lean()

  return api.success(
    substitutions.map((item) => ({
      id: item._id,
      className: item.className,
      teacher: item.teacher,
      subject: item.subject,
      replacement: item.replacement,
      room: item.room || '',
      startTime: item.startTime,
      endTime: item.endTime,
      lessonNumber: item.lessonNumber ?? null,
      note: item.note || '',
      date: item.date ? toDateInputValue(item.date) : '',
      isPast: Boolean(item.date && new Date(item.date) < startOfToday),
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
    room: room ?? '',
    startTime,
    endTime,
    lessonNumber,
    note,
    date: date ?? '',
  })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
  }

  let parsedDate = new Date()
  if (validatedFields.data.date) {
    parsedDate = parseDateOnly(validatedFields.data.date)
    if (!parsedDate) {
      return api.badRequest('Nieprawidłowa data zastępstwa')
    }
  }

  try {
    const newSubstitution = new Substitution({
      className: validatedFields.data.className,
      teacher: validatedFields.data.teacher,
      subject: validatedFields.data.subject,
      replacement: validatedFields.data.replacement,
      room: validatedFields.data.room,
      startTime: validatedFields.data.startTime,
      endTime: validatedFields.data.endTime,
      lessonNumber: validatedFields.data.lessonNumber,
      note: validatedFields.data.note,
      date: parsedDate,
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

export const DELETE = withAuth(async (request, { session }) => {
  const { searchParams } = new URL(request.url)
  const scope = searchParams.get('scope')

  if (scope !== 'past' && scope !== 'all') {
    return api.badRequest('Nieprawidłowy zakres usuwania (dozwolone: past, all)')
  }

  const filter = scope === 'past' ? { date: { $lt: getStartOfToday() } } : {}

  try {
    const result = await Substitution.deleteMany(filter)
    const deletedCount = result.deletedCount || 0

    await logAudit({
      userId: session.userId,
      action: 'DELETE',
      resource: 'Substitution',
      details:
        scope === 'past'
          ? `Usunięto archiwalne zastępstwa (${deletedCount})`
          : `Wyczyszczono wszystkie zastępstwa (${deletedCount})`,
    })

    return api.success({
      message:
        scope === 'past'
          ? `Usunięto ${deletedCount} przeszłych zastępstw`
          : `Usunięto wszystkie zastępstwa (${deletedCount})`,
      deletedCount,
    })
  } catch (error) {
    console.error('Substitution bulk DELETE error:', error)
    return api.serverError('Błąd podczas usuwania zastępstw')
  }
})
