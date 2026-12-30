import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'
import { AuditLog } from '@/lib/models/auditLog'
import { connectToDB } from '@/lib/mongoose'
import { formatDate } from '@/lib/formatDate'

function escapeRegex(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
}

export const GET = withAuth(
  async (request) => {
    await connectToDB()

    const { searchParams } = new URL(request.url)
    const action = searchParams.get('action')
    const resource = searchParams.get('resource')
    const search = searchParams.get('search')
    const fromDate = searchParams.get('fromDate')
    const toDate = searchParams.get('toDate')
    const parsedLimit = parseInt(searchParams.get('limit') || '100', 10)
    const parsedPage = parseInt(searchParams.get('page') || '1', 10)
    const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 300) : 100
    const page = Number.isFinite(parsedPage) && parsedPage > 0 ? parsedPage : 1
    const skip = (page - 1) * limit

    const filter = {}

    if (action && action !== 'all') {
      filter.action = action.toUpperCase()
    }

    if (resource && resource !== 'all') {
      filter.resource = resource
    }

    if (search && search.trim()) {
      const regex = new RegExp(escapeRegex(search.trim()), 'i')
      filter.$or = [{ details: regex }, { userName: regex }, { resource: regex }]
    }

    if (fromDate || toDate) {
      filter.createdAt = {}
      if (fromDate) {
        const from = new Date(fromDate)
        if (!Number.isNaN(from.getTime())) {
          filter.createdAt.$gte = from
        }
      }
      if (toDate) {
        const to = new Date(toDate)
        if (!Number.isNaN(to.getTime())) {
          to.setHours(23, 59, 59, 999)
          filter.createdAt.$lte = to
        }
      }
      if (Object.keys(filter.createdAt).length === 0) {
        delete filter.createdAt
      }
    }

    const [logs, total] = await Promise.all([
      AuditLog.find(filter)
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit)
        .populate('userId', 'name')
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
        userName: log.userId?.name || log.userName || 'System',
        createdAt: formatDate(log.createdAt),
        rawDate: log.createdAt,
      })),
    })
  },
  { adminOnly: true },
)
