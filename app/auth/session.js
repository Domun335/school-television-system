import 'server-only'

import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const secretKey =
  process.env.SECRET_KEY ||
  (process.env.NODE_ENV === 'development' ? 'school-television-system-dev-secret-key-32chars' : '')
if (!secretKey && process.env.NODE_ENV === 'production') {
  throw new Error('Zmienna SECRET_KEY musi być zdefiniowana w pliku .env')
}
const key = new TextEncoder().encode(secretKey)

export async function encrypt(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('12h')
    .sign(key)
}

export async function decrypt(session = '') {
  try {
    const { payload } = await jwtVerify(session, key, {
      algorithms: ['HS256'],
    })
    return payload
  } catch (error) {
    return null
  }
}

export async function createSession(userId, role = 'editor') {
  const expiresAt = new Date(Date.now() + 12 * 60 * 60 * 1000) // 12 hours
  const session = await encrypt({ userId, role, expiresAt })
  const cookieStore = await cookies()

  cookieStore.set('session', session, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })

  redirect('/adminpanel')
}

export async function getSession() {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get('session')?.value
  if (!sessionToken) return null
  return await decrypt(sessionToken)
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
