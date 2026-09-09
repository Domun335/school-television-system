import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import * as api from '@/lib/api/apiResponse'

export function withAuth(handler, options = {}) {
  return async (request, context = {}) => {
    try {
      const session = await getSession()
      if (!session?.userId) {
        return api.unauthorized()
      }
      if (options.adminOnly && session.role !== 'admin') {
        return api.forbidden()
      }
      await connectToDB()
      return await handler(request, { ...context, session })
    } catch (error) {
      console.error('API Error in withAuth:', error)
      return api.serverError(error?.message || 'Wystąpił błąd serwera')
    }
  }
}
