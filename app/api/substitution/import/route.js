import { SubstitutionSchema } from '@/app/api/definitions'
import { Substitution } from '@/lib/models/substitution'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import { parseDateOnly } from '@/lib/formatDate'
import * as api from '@/lib/api/apiResponse'

export const POST = withAuth(async (request, { session }) => {
  await connectToDB()

  let items = []
  const contentType = request.headers.get('content-type') || ''

  if (contentType.includes('application/json')) {
    const body = await request.json()
    items = Array.isArray(body) ? body : (body.substitutions || body.items || body.rows || [])
  } else {
    return api.badRequest('Nieobsługiwany format danych. Oczekiwano JSON.')
  }

  if (!items.length) {
    return api.badRequest('Brak danych do zaimportowania.')
  }

  if (items.length > 200) {
    return api.badRequest('Maksymalna liczba zastępstw w jednym imporcie to 200.')
  }

  const validDocs = []
  const errors = []

  for (let i = 0; i < items.length; i++) {
    const raw = items[i]
    const validated = SubstitutionSchema.safeParse({
      className: raw.className || raw.klasa,
      teacher: raw.teacher || raw.nauczyciel,
      subject: raw.subject || raw.przedmiot,
      replacement: raw.replacement || raw.zastepca || raw.zastepstwo || raw.zastepowanyPrzedmiot,
      room: String(raw.room || raw.sala || ''),
      startTime: String(raw.startTime || raw.od || raw.rozpoczecie || ''),
      endTime: String(raw.endTime || raw.do || raw.zakonczenie || ''),
      lessonNumber: raw.lessonNumber ?? raw.lekcja ?? raw.nrLekcji ?? null,
      note: raw.note || raw.uwagi || '',
    })

    if (!validated.success) {
      errors.push({
        row: i + 1,
        errors: validated.error.flatten().fieldErrors,
      })
    } else {
      const dateRaw = raw.date || raw.data
      const parsedDate = dateRaw ? parseDateOnly(String(dateRaw)) : null
      validDocs.push({
        ...validated.data,
        date: parsedDate || new Date(),
        author: session.userId,
      })
    }
  }

  if (errors.length > 0 && validDocs.length === 0) {
    return api.badRequest('Żaden wiersz nie przeszedł walidacji.', errors)
  }

  try {
    const inserted = await Substitution.insertMany(validDocs)

    await logAudit({
      userId: session.userId,
      action: 'CREATE',
      resource: 'Substitution',
      details: `Zaimportowano ${inserted.length} zastępstw (błędnych wierszy: ${errors.length})`,
    })

    const msg = `Pomyślnie zaimportowano ${inserted.length} zastępstw.${errors.length > 0 ? ` Pominięto ${errors.length} niepoprawnych wierszy.` : ''}`
    return api.created(msg, {
      count: inserted.length,
      skipped: errors.length,
      errors: errors.length > 0 ? errors : undefined,
    })
  } catch (error) {
    console.error('Substitution CSV import error:', error)
    return api.serverError('Błąd podczas zapisu zaimportowanych zastępstw.')
  }
})
