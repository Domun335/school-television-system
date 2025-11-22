import { NextResponse } from 'next/server'
import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import { verifySession } from '@/app/auth/session'

export async function GET() {
  const session = await verifySession()
  if (!session) {
    return NextResponse.json({ error: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()
  const user = await User.findById(session.userId).select('name').lean()

  if (!user) {
    return NextResponse.json({ error: 'Użytkownik nie znaleziony' }, { status: 404 })
  }

  return NextResponse.json({
    id: user._id,
    name: user.name,
  })
}
