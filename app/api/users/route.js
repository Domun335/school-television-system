import { NextResponse } from 'next/server'
import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import { verifySession } from '@/app/auth/session'

export async function GET() {
  const session = await verifySession()
  if (!session) {
    return NextResponse.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()
  const users = await User.find().select('name createdAt').lean()

  if (!users || users.length === 0) return NextResponse.json([])

  const result = users.map((item) => ({
    id: item._id,
    name: item.name,
    createdAt: item.createdAt.toLocaleString('pl-PL', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    }),
  }))

  return NextResponse.json(result)
}
