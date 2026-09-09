import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'
import { AuditLog } from '@/lib/models/auditLog'
import { connectToDB } from '@/lib/mongoose'
import { formatDate } from '@/lib/formatDate'

export const GET = withAuth(
  async (request) => {
    await connectToDB()

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    const resource = searchParams.get('resource')
    const search = searchParams.get('search')
    const fromDate = searchParams.get('fromDate')
    const toDate = searchParams.get('toDate')
    const limit = Math.min(parseInt(searchParams.get('limit') || '100', 10), 300)
    const page = Math.max(parseInt(searchParams.get('page') || '1', 10), 1)
    const skip = (page - 1) * limit

    const filter = {}

    if (action && action !== 'all') {
      filter.action = action.toUpperCase()
    }

    if (resource && resource !== 'all') {
      filter.resource = resource
    }

    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i')
      filter.$or = [{ details: regex }, { userName: regex }, { resource: regex }]
    }

    if (fromDate || toDate) {
      filter.createdAt = {}
      if (fromDate) {
        filter.createdAt.$gte = new Date(fromDate)
      }
      if (toDate) {
        const to = new Date(toDate)
        to.setHours(23, 59, 59, 999)
        filter.createdAt.$lte = to
      }
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'username name')
        .lean(),
      AuditLog.countDocuments(filter),
    ])

    return api.success({
      total,
      page,
      limit,
      logs: logs.map((log) => ({
        id: log._id,
        action: log.action,
        resource: log.resource,
        resourceId: log.resourceId || '',
        details: log.details || '',
        userName: log.userId?.username || log.userName || 'System',
        createdAt: formatDate(log.createdAt),
        rawDate: log.createdAt,
      })),
    })
  },
  { adminOnly: true },
)
