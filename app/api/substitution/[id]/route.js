import { SubstitutionSchema } from '@/app/api/definitions'
import { Substitution } from '@/lib/models/substitution'
import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'

export async function PATCH(request, { params }) {
  try {
    await connectToDB()
    const { id } = await params
    const session = await getSession()

    if (!session?.userId) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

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
      return Response.json(
        { message: validatedFields.error.flatten().fieldErrors },
        { status: 400 },
      )
    }

    const updateData = { ...validatedFields.data }
    if (date) {
      updateData.date = new Date(date)
    }

    const updatedSubstitution = await Substitution.findByIdAndUpdate(
      id,
      updateData,
      {
        new: true,
        runValidators: true,
      },
    )

    if (!updatedSubstitution) {
      return Response.json({ message: 'Zastępstwo nie znalezione' }, { status: 404 })
    }

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'Substitution',
      resourceId: id,
      details: `Zaktualizowano zastępstwo dla klasy: ${updatedSubstitution.className}`,
    })

    return Response.json({ message: 'Dane pomyślnie zaktualizowane' }, { status: 200 })
  } catch (error) {
    console.error('PATCH error:', error)
    return Response.json(
      { message: 'Błąd serwera podczas aktualizacji' },
      { status: 500 },
    )
  }
}

export async function DELETE(request, { params }) {
  try {
    await connectToDB()
    const { id } = await params
    const session = await getSession()

    if (!session?.userId) {
      return Response.json({ message: 'Brak dostępu do tej operacji' }, { status: 403 })
    }

    const deletedSubstitution = await Substitution.findByIdAndDelete(id)

    if (!deletedSubstitution) {
      return Response.json({ message: 'Zastępstwo nie znalezione' }, { status: 404 })
    }

    await logAudit({
      userId: session.userId,
      action: 'DELETE',
      resource: 'Substitution',
      resourceId: id,
      details: `Usunięto zastępstwo dla klasy: ${deletedSubstitution.className}`,
    })

    return Response.json({ message: 'Zastępstwo usunięte pomyślnie' }, { status: 200 })
  } catch (error) {
    console.error('DELETE error:', error)
    return Response.json({ message: 'Błąd serwera podczas usuwania' }, { status: 500 })
  }
}
