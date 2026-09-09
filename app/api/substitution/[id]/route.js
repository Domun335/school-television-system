import { SubstitutionSchema } from '@/app/api/definitions'
import { Substitution } from '@/lib/models/substitution'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export const PATCH = withAuth(async (request, { params, session }) => {
  const { id } = await params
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

  const updateData = { ...validatedFields.data }
  if (date) {
    updateData.date = new Date(date)
  }

  const updatedSubstitution = await Substitution.findByIdAndUpdate(id, updateData, {
    new: true,
    runValidators: true,
  })

  if (!updatedSubstitution) {
    return api.notFound('Zastępstwo nie znalezione')
  }

  await logAudit({
    userId: session.userId,
    action: 'UPDATE',
    resource: 'Substitution',
    resourceId: id,
    details: `Zaktualizowano zastępstwo dla klasy: ${updatedSubstitution.className}`,
  })

  return api.success({ message: 'Dane pomyślnie zaktualizowane' })
})

export const DELETE = withAuth(async (request, { params, session }) => {
  const { id } = await params

  const deletedSubstitution = await Substitution.findByIdAndDelete(id)

  if (!deletedSubstitution) {
    return api.notFound('Zastępstwo nie znalezione')
  }

  await logAudit({
    userId: session.userId,
    action: 'DELETE',
    resource: 'Substitution',
    resourceId: id,
    details: `Usunięto zastępstwo dla klasy: ${deletedSubstitution.className}`,
  })

  return api.success({ message: 'Zastępstwo usunięte pomyślnie' })
})
