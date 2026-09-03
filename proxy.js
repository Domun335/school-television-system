import { NextResponse } from 'next/server'
import { decrypt } from '@/app/auth/session'
import { anyUserExist } from '@/lib/userUtils'

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt|uploads).*)'],
}

const protectedRoutes = ['/adminpanel']

export default async function proxy(req) {
  const path = req.nextUrl.pathname

  const cookie = req.cookies.get('session')?.value
  const session = await decrypt(cookie)

  const hasUser = await anyUserExist()
  const userId = session?.userId
  const userRole = session?.role

  if (!hasUser && path !== '/first-signup') {
    return NextResponse.redirect(new URL('/first-signup', req.nextUrl))
  }

  if (hasUser && path === '/first-signup') {
    return NextResponse.redirect(new URL('/', req.nextUrl))
  }

  const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route))

  if (isProtectedRoute && !userId) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }

  if (path.startsWith('/adminpanel/users') && userRole !== 'admin') {
    return NextResponse.redirect(new URL('/adminpanel', req.nextUrl))
  }

  if (userId && path.startsWith('/login')) {
    return NextResponse.redirect(new URL('/adminpanel', req.nextUrl))
  }

  return NextResponse.next()
}
