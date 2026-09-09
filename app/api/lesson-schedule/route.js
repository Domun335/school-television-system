import { LessonSchedule, defaultLessons } from '@/lib/models/lessonSchedule'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'
import { z } from 'zod'

const LessonItemSchema = z.object({
  lesson: z.coerce.number().int().min(1).max(20),
  startTime: z.string().trim().min(3).max(10),
  endTime: z.string().trim().min(3).max(10),
})

const ScheduleUpdateSchema = z.object({
  lessons: z.array(LessonItemSchema).min(1).max(20),
})

export async function GET() {
  await connectToDB()

  let schedule = await LessonSchedule.findOne().lean()

  if (!schedule) {
    const created = new LessonSchedule({ lessons: defaultLessons })
    await created.save()
    schedule = created.toObject()
  }

  const sortedLessons = (schedule.lessons || defaultLessons)
    .slice()
    .sort((a, b) => a.lesson - b.lesson)

  return api.success({
    lessons: sortedLessons.map((l) => ({
      lesson: l.lesson,
      startTime: l.startTime,
      endTime: l.endTime,
      label: `Lekcja ${l.lesson} (${l.startTime} - ${l.endTime})`,
    })),
  })
}

export const PUT = withAuth(async (request, { session }) => {
  await connectToDB()

  const body = await request.json()
  const validated = ScheduleUpdateSchema.safeParse(body)

  if (!validated.success) {
    return api.badRequest(validated.error.flatten().fieldErrors)
  }

  const sortedLessons = validated.data.lessons
    .slice()
    .sort((a, b) => a.lesson - b.lesson)

  try {
    const updated = await LessonSchedule.findOneAndUpdate(
      {},
      { $set: { lessons: sortedLessons } },
      { upsert: true, new: true, runValidators: true },
    )

    await logAudit({
      userId: session.userId,
      action: 'UPDATE',
      resource: 'LessonSchedule',
      details: `Zaktualizowano rozkład dzwonków szkolnych (${sortedLessons.length} lekcji)`,
    })

    return api.success({
      message: 'Harmonogram dzwonków został pomyślnie zapisany',
      lessons: updated.lessons,
    })
  } catch (err) {
    console.error('Update lesson schedule error:', err)
    return api.serverError('Błąd zapisu harmonogramu dzwonków')
  }
})
