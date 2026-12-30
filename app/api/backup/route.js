import { withAuth } from '@/lib/api/withAuth'
import { Display } from '@/lib/models/display'
import { Announcement } from '@/lib/models/announcement'
import { Substitution } from '@/lib/models/substitution'
import { Gallery } from '@/lib/models/gallery'
import { Iframe } from '@/lib/models/iframe'
import { CenterContent } from '@/lib/models/centerContent'
import { LessonSchedule } from '@/lib/models/lessonSchedule'
import { logAudit } from '@/lib/models/auditLog'
import { toDateInputValue } from '@/lib/formatDate'

export const GET = withAuth(
  async (request, { session }) => {
    const [display, lessonSchedule, announcements, substitutions, gallery, iframe, centerContent] =
      await Promise.all([
        Display.findOne().sort({ _id: -1 }).lean(),
        LessonSchedule.findOne().lean(),
        Announcement.find().sort({ createdAt: -1 }).lean(),
        Substitution.find().sort({ date: -1, createdAt: -1 }).lean(),
        Gallery.find().sort({ createdAt: -1 }).lean(),
        Iframe.findOne().sort({ _id: -1 }).lean(),
        CenterContent.find().lean(),
      ])

    // Intentionally exclude User collection and password hashes from export
    const payload = {
      exportedAt: new Date().toISOString(),
      version: '2.2.1',
      display: display || null,
      lessonSchedule: lessonSchedule || null,
      announcements,
      substitutions,
      gallery,
      iframe: iframe || null,
      centerContent,
    }

    await logAudit({
      userId: session.userId,
      action: 'CREATE',
      resource: 'Backup',
      details: 'Pobrano kopię zapasową konfiguracji i treści (JSON)',
    })

    const filename = `school-tv-backup-${toDateInputValue()}.json`

    return new Response(JSON.stringify(payload, null, 2), {
      status: 200,
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Content-Disposition': `attachment; filename="${filename}"`,
      },
    })
  },
  { adminOnly: true },
)
