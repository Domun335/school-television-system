import { NewsSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'
import { formatDate } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export async function GET() {
  await connectToDB()

  const news = await Announcement.find({ type: 'ticker' })
    .sort({ createdAt: -1 })
    .select('title content createdAt')
    .lean()

  return api.success(
    news.map((item) => ({
      id: item._id,
      title: item.title,
      content: item.content,
      createdAt: formatDate(item.createdAt),
    })),
  )
}

export const POST = withAuth(async (request, { session }) => {
  const body = await request.json()
  const { title, content } = body

  const validatedFields = NewsSchema.safeParse({
    title,
    content,
  })

  if (!validatedFields.success) {
    return api.badRequest(validatedFields.error.flatten().fieldErrors)
  }

  try {
    const newTickerItem = new Announcement({
      ...validatedFields.data,
      type: 'ticker',
      author: session.userId,
    })

    await newTickerItem.save()

    await logAudit({
      userId: session.userId,
      action: 'CREATE',
      resource: 'NewsTicker',
      resourceId: newTickerItem._id.toString(),
      details: `Utworzono wpis paska informacyjnego: ${newTickerItem.title}`,
    })

    return api.created('Wiadomość pomyślnie utworzona')
  } catch (error) {
    console.error('News POST error:', error)
    return api.serverError('Błąd serwera podczas tworzenia wiadomości')
  }
})
