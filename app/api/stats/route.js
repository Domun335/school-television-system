import { getSession } from '@/app/auth/session'
import { connectToDB } from '@/lib/mongoose'
import { Announcement } from '@/lib/models/announcement'
import { Substitution } from '@/lib/models/substitution'
import { Gallery } from '@/lib/models/gallery'
import { User } from '@/lib/models/user'
import { Display } from '@/lib/models/display'
import { AuditLog, cleanOldAuditLogs } from '@/lib/models/auditLog'

export async function GET() {
  const session = await getSession()
  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  await connectToDB()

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

  return Response.json({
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
      createdAt: log.createdAt
        ? new Date(log.createdAt).toLocaleString('pl-PL', {
            day: '2-digit',
            month: '2-digit',
            hour: '2-digit',
            minute: '2-digit',
          })
        : '',
    })),
  })
}

export async function DELETE() {
  const session = await getSession()
  if (!session?.userId) {
    return Response.json({ message: 'Brak dostępu' }, { status: 401 })
  }

  if (session.role !== 'admin') {
    return Response.json(
      { message: 'Tylko administrator może usuwać wpisy dziennika' },
      { status: 403 },
    )
  }

  await connectToDB()

  const deletedCount = await cleanOldAuditLogs(30)

  return Response.json({
    message:
      deletedCount > 0
        ? `Usunięto ${deletedCount} wpisów starszych niż miesiąc`
        : 'Brak wpisów starszych niż miesiąc',
    deletedCount,
  })
}
