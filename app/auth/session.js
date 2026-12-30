import 'server-only'

import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'

function getKey() {
  const secretKey = process.env.SECRET_KEY
  if (!secretKey || secretKey.length < 16) {
    throw new Error('SECRET_KEY must be set and contain at least 16 characters')
  }
  return new TextEncoder().encode(secretKey)
}

export async function encrypt(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(getKey())
}

export async function decrypt(session = '') {
  if (!session) return null
  try {
    const { payload } = await jwtVerify(session, getKey(), {
      algorithms: ['HS256'],
    })
    return payload
  } catch {
    return null
  }
}

export async function createSession(userId, role = 'editor') {
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000) // 12 hours
  const session = await encrypt({ userId, role, expiresAt })
  const cookieStore = await cookies()

  cookieStore.set('session', session, {
    httpOnly: true,
    secure: process.env.COOKIE_SECURE === 'true',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })

  redirect('/adminpanel')
}

export async function getSession() {
  const cookieStore = await cookies()
  return getSessionUser(cookieStore.get('session')?.value)
}

export async function getSessionUser(token) {
  const session = await decrypt(token)
  if (typeof session?.userId !== 'string' || !/^[a-f\d]{24}$/i.test(session.userId)) return null

  await connectToDB()
  const user = await User.findById(session.userId).select('role').lean()
  if (!user) return null

  return { userId: user._id.toString(), role: user.role || 'editor' }
}

export async function verifySession() {
  const session = await getSession()

  if (!session?.userId) {
    redirect('/login')
  }

  return { userId: session.userId, role: session.role || 'editor' }
}

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
  redirect('/login')
}
