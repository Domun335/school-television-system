import 'server-only'

import { SignJWT, jwtVerify } from 'jose'
import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'

const secretKey = process.env.SECRET_KEY
const key = new TextEncoder().encode(secretKey)

export async function encrypt(payload) {
  return await new SignJWT(payload)
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('2h')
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

export async function createSession(userId) {
  const expiresAt = new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 godziny
  const session = await encrypt({ userId, expiresAt })
  const cookieStore = await cookies()

  cookieStore.set('session', session, {
    httpOnly: true,
    expires: expiresAt,
    sameSite: 'lax',
    path: '/',
  })

  redirect('/adminpanel')
}

export async function verifySession() {
  const cookieStore = await cookies()
  const sessionToken = cookieStore.get('session')?.value

  const session = await decrypt(sessionToken)

  if (!session?.userId) {
    redirect('/login')
  }

  return { userId: session.userId }
}

export async function deleteSession() {
  const cookieStore = await cookies()
  cookieStore.delete('session')
  redirect('/login')
}
