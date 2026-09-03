import { NewsSchema } from '@/app/api/definitions'
import { Announcement } from '@/lib/models/announcement'
import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { logAudit } from '@/lib/models/auditLog'

export async function GET() {
  await connectToDB()

  const news = await Announcement.find({ type: 'ticker' })
    .sort({ createdAt: -1 })
    .select('title content createdAt')
    .lean()

  return Response.json(
    news.map((item) => ({
      id: item._id,
      title: item.title,
      content: item.content,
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
  const { title, content } = body

  const validatedFields = NewsSchema.safeParse({
    title,
    content,
  })

  if (!validatedFields.success) {
    return Response.json({ message: validatedFields.error.flatten().fieldErrors }, { status: 400 })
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

    return Response.json({ message: 'Wiadomość pomyślnie utworzona' }, { status: 201 })
  } catch (error) {
    console.error('News POST error:', error)
    return Response.json({ message: 'Błąd serwera podczas tworzenia wiadomości' }, { status: 500 })
  }
}
