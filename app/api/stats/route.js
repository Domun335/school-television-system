import { withAuth } from '@/lib/api/withAuth'
import * as api from '@/lib/api/apiResponse'
import { Announcement } from '@/lib/models/announcement'
import { Substitution } from '@/lib/models/substitution'
import { Gallery } from '@/lib/models/gallery'
import { User } from '@/lib/models/user'
import { Display } from '@/lib/models/display'
import { AuditLog } from '@/lib/models/auditLog'
import { formatDateShort } from '@/lib/formatDate'

export const GET = withAuth(async () => {
  const [
    announcementsCount,
    tickerCount,
    substitutionsCount,
    galleryCount,
    usersCount,
    display,
    recentLogs,
  ] = await Promise.all([
    Announcement.countDocuments({
      $or: [{ type: 'announcement' }, { type: { $exists: false } }, { type: null }],
    }),
    Announcement.countDocuments({ type: 'ticker' }),
    Substitution.countDocuments({}),
    Gallery.countDocuments({}),
    User.countDocuments({}),
    Display.findOne().sort({ _id: -1 }).lean(),
    AuditLog.find().sort({ createdAt: -1 }).limit(6).lean(),
  ])

  return api.success({
    counts: {
      announcements: announcementsCount,
      ticker: tickerCount,
      substitutions: substitutionsCount,
      gallery: galleryCount,
      users: usersCount,
    },
    display: {
      leftContentType: display?.leftContentType || 'none',
      centerContentType: display?.centerContentType || 'none',
      rightContentType: display?.rightContentType || 'none',
      luckyNumber: display?.luckyNumber ?? 0,
    },
    recentLogs: recentLogs.map((log) => ({
      id: log._id,
      action: log.action,
      resource: log.resource,
      details: log.details,
      userName: log.userName,
      createdAt: formatDateShort(log.createdAt),
    })),
  })
})
