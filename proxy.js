import { NextResponse } from 'next/server'
import { getSessionUser } from '@/app/auth/session'
import { anyUserExist } from '@/lib/userUtils'

export const config = {
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|robots.txt|uploads).*)'],
}

const protectedRoutes = ['/adminpanel']

export default async function proxy(req) {
  const path = req.nextUrl.pathname

  const hasUser = await anyUserExist()

  if (!hasUser && path !== '/first-signup') {
    return NextResponse.redirect(new URL('/first-signup', req.nextUrl))
  }

  if (hasUser && path === '/first-signup') {
    return NextResponse.redirect(new URL('/', req.nextUrl))
  }

  const isProtectedRoute = protectedRoutes.some((route) => path.startsWith(route))
  const isLogin = path.startsWith('/login')
  if (!isProtectedRoute && !isLogin) return NextResponse.next()

  const session = await getSessionUser(req.cookies.get('session')?.value)
  if (isProtectedRoute && !session) {
    return NextResponse.redirect(new URL('/login', req.nextUrl))
  }

  if (
    (path.startsWith('/adminpanel/users') || path.startsWith('/adminpanel/audit')) &&
    session?.role !== 'admin'
  ) {
    return NextResponse.redirect(new URL('/adminpanel', req.nextUrl))
  }

  if (session && isLogin) {
    return NextResponse.redirect(new URL('/adminpanel', req.nextUrl))
  }

  return NextResponse.next()
}
