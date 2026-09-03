import { NextResponse } from 'next/server'
import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import { getSession } from '@/app/auth/session'

export async function GET() {
  const session = await getSession()
  if (!session?.userId) {
    return NextResponse.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  if (session.role !== 'admin') {
    return NextResponse.json(
      { message: 'Tylko administrator ma dostęp do listy użytkowników' },
      { status: 403 },
    )
  }

  await connectToDB()
  const users = await User.find().select('name role createdAt').sort({ createdAt: -1 }).lean()

  if (!users || users.length === 0) return NextResponse.json([])

  const result = users.map((item) => ({
    id: item._id,
    name: item.name,
    role: item.role || 'editor',
    createdAt: item.createdAt
      ? new Date(item.createdAt).toLocaleString('pl-PL', {
          year: 'numeric',
          month: '2-digit',
          day: '2-digit',
          hour: '2-digit',
          minute: '2-digit',
        })
      : '',
  }))

  return NextResponse.json(result)
}
