import { SubstitutionSchema } from '@/app/api/definitions'
import { Substitution } from '@/lib/models/substitution'
import mongoose from 'mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { parseDateOnly } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export const PATCH = withAuth(async (request, { params, session }) => {
  const { id } = await params
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return api.badRequest('Nieprawidłowy identyfikator zastępstwa')
  }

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

  const updateData = {
    className: validatedFields.data.className,
    teacher: validatedFields.data.teacher,
    subject: validatedFields.data.subject,
    replacement: validatedFields.data.replacement,
    room: validatedFields.data.room,
    startTime: validatedFields.data.startTime,
    endTime: validatedFields.data.endTime,
    lessonNumber: validatedFields.data.lessonNumber,
    note: validatedFields.data.note,
  }
  if (validatedFields.data.date) {
    const parsedDate = parseDateOnly(validatedFields.data.date)
    if (!parsedDate) {
      return api.badRequest('Nieprawidłowa data zastępstwa')
    }
    updateData.date = parsedDate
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
  if (!mongoose.Types.ObjectId.isValid(id)) {
    return api.badRequest('Nieprawidłowy identyfikator zastępstwa')
  }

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
