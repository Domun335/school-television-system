import { User } from '@/lib/models/user'
import { formatDate } from '@/lib/formatDate'
import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'

export const GET = withAuth(
  async () => {
    const users = await User.find().select('name role createdAt').sort({ createdAt: -1 }).lean()

    if (!users || users.length === 0) return api.success([])

    const result = users.map((item) => ({
      id: item._id,
      name: item.name,
      role: item.role || 'editor',
      createdAt: formatDate(item.createdAt),
    }))

    return api.success(result)
  },
  { adminOnly: true },
)
