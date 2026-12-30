import { connectToDB } from '@/lib/mongoose'
import { Display } from '@/lib/models/display'
import { Announcement } from '@/lib/models/announcement'
import { Substitution } from '@/lib/models/substitution'
import { Gallery } from '@/lib/models/gallery'
import { Iframe } from '@/lib/models/iframe'
import { CenterContent } from '@/lib/models/centerContent'
import { LessonSchedule, defaultLessons } from '@/lib/models/lessonSchedule'
import { formatDate, getStartOfToday, toDateInputValue } from '@/lib/formatDate'
import { maybeAutoDrawLuckyNumber } from '@/lib/luckyNumber'
import * as api from '@/lib/api/apiResponse'

import { getWeatherData } from '@/lib/weather'

const DISPLAY_SELECT =
  'leftContentType centerContentType rightContentType luckyNumber showNewsTicker colorTheme weatherCity weatherLat weatherLon showWeather countdownTitle countdownDate showCountdown countdownAutoHide countdownHideAfterDays showBellCountdown urgentActive urgentMessage urgentMode nightModeEnabled schoolStartTime schoolEndTime nightModeWeekends autoLuckyNumber autoLuckyNumberMax autoLuckyNumberTime autoLuckyNumberLastDate'

export async function GET() {
  await connectToDB()

  let display = await Display.findOne().sort({ _id: -1 }).select(DISPLAY_SELECT).lean()

  if (!display) {
    const defaultDisplay = new Display({
      leftContentType: 'none',
      centerContentType: 'none',
      rightContentType: 'none',
      luckyNumber: 0,
      showNewsTicker: true,
      colorTheme: 'amber',
      weatherCity: 'Warszawa',
      weatherLat: 52.23,
      weatherLon: 21.01,
      showWeather: true,
      countdownTitle: '',
      countdownDate: '',
      showCountdown: false,
      countdownAutoHide: false,
      countdownHideAfterDays: 1,
      showBellCountdown: true,
      urgentActive: false,
      urgentMessage: '',
      urgentMode: 'banner',
      nightModeEnabled: false,
      schoolStartTime: '07:00',
      schoolEndTime: '17:00',
      nightModeWeekends: true,
      autoLuckyNumber: false,
      autoLuckyNumberMax: 35,
      autoLuckyNumberTime: '07:30',
      autoLuckyNumberLastDate: '',
    })
    await defaultDisplay.save()
    display = defaultDisplay.toObject()
  }

  display = await maybeAutoDrawLuckyNumber(display)

  let weather = null
  if (display.showWeather !== false) {
    weather = await getWeatherData(
      display.weatherLat ?? 52.23,
      display.weatherLon ?? 21.01,
      display.weatherCity || 'Warszawa',
    )
  }

  const now = new Date()
  const startOfToday = getStartOfToday()

  const [announcements, substitutions, gallery, news, iframe, centerContent, scheduleDoc] =
    await Promise.all([
      Announcement.find({
        $and: [
          { $or: [{ type: 'announcement' }, { type: { $exists: false } }, { type: null }] },
          {
            $or: [
              { expiresAt: null },
              { expiresAt: { $exists: false } },
              { expiresAt: { $gte: now } },
            ],
          },
        ],
      })
        .sort({ priority: -1, createdAt: -1 })
        .select('title content createdAt priority linkUrl expiresAt')
        .lean(),

      Substitution.find({ date: { $gte: startOfToday } })
        .sort({ date: 1, lessonNumber: 1, startTime: 1, createdAt: 1 })
        .select('className teacher subject replacement room startTime endTime lessonNumber note date createdAt')
        .lean(),

      Gallery.find()
        .sort({ createdAt: -1 })
        .select('title path createdAt')
        .lean(),

      Announcement.find({ type: 'ticker' })
        .sort({ createdAt: -1 })
        .select('title content createdAt')
        .lean(),

      Iframe.findOne()
        .sort({ _id: -1 })
        .select('src style')
        .lean(),

      CenterContent.findOne({
        typ: display.centerContentType || 'none',
      }).lean(),

      LessonSchedule.findOne().lean(),
    ])

  const lessonSchedule = ((scheduleDoc?.lessons?.length ? scheduleDoc.lessons : defaultLessons) || [])
    .slice()
    .sort((a, b) => a.lesson - b.lesson)
    .map((l) => ({
      lesson: l.lesson,
      startTime: l.startTime,
      endTime: l.endTime,
    }))

  let isCountdownActive = Boolean(display.showCountdown && display.countdownDate)
  const autoHide = Boolean(display.countdownAutoHide)
  const hideAfterDays = Number(display.countdownHideAfterDays ?? 1)

  if (isCountdownActive && autoHide && display.countdownDate) {
    const [y, m, d] = display.countdownDate.split('-').map(Number)
    if (y && m && d) {
      const expirationTime = new Date(y, m - 1, d + hideAfterDays, 23, 59, 59, 999).getTime()
      if (Date.now() > expirationTime) {
        isCountdownActive = false
      }
    }
  }

  return api.success({
    display: {
      id: display._id,
      leftContentType: display.leftContentType || 'none',
      centerContentType: display.centerContentType || 'none',
      rightContentType: display.rightContentType || 'none',
      luckyNumber: display.luckyNumber ?? 0,
      showNewsTicker: display.showNewsTicker ?? true,
      colorTheme: display.colorTheme || 'amber',
      weatherCity: display.weatherCity || 'Warszawa',
      showWeather: display.showWeather ?? true,
      weather,
      showBellCountdown: display.showBellCountdown ?? true,
      urgent: {
        active: Boolean(display.urgentActive && display.urgentMessage),
        message: display.urgentMessage || '',
        mode: display.urgentMode || 'banner',
      },
      nightMode: {
        enabled: Boolean(display.nightModeEnabled),
        startTime: display.schoolStartTime || '07:00',
        endTime: display.schoolEndTime || '17:00',
        weekends: display.nightModeWeekends ?? true,
      },
      countdown: {
        title: display.countdownTitle || '',
        date: display.countdownDate || '',
        autoHide,
        hideAfterDays,
        active: isCountdownActive,
      },
    },
    lessonSchedule,
    announcements: announcements.map((item) => ({
      id: item._id,
      title: item.title,
      content: item.content,
      priority: item.priority || 0,
      linkUrl: item.linkUrl || '',
      createdAt: formatDate(item.createdAt),
    })),
    substitutions: substitutions.map((item) => ({
      id: item._id,
      className: item.className,
      teacher: item.teacher,
      subject: item.subject,
      replacement: item.replacement,
      room: item.room,
      startTime: item.startTime,
      endTime: item.endTime,
      lessonNumber: item.lessonNumber ?? null,
      note: item.note || '',
      date: item.date ? toDateInputValue(item.date) : '',
      createdAt: formatDate(item.createdAt),
    })),
    gallery: gallery.map((item) => ({
      id: item._id,
      title: item.title,
      path: item.path,
      createdAt: formatDate(item.createdAt),
    })),
    news: news.map((item) => ({
      id: item._id,
      title: item.title,
      content: item.content,
      createdAt: formatDate(item.createdAt),
    })),
    iframe: {
      id: iframe?._id || null,
      src: iframe?.src || '',
      style: iframe?.style || '',
    },
    centerContent: {
      id: centerContent?._id || null,
      path: centerContent?.path || '',
      typ: centerContent?.typ || display.centerContentType || 'none',
      timePerSlide: centerContent?.timePerSlide || 10,
    },
  })
}
