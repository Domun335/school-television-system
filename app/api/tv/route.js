import { connectToDB } from '@/lib/mongoose'
import { Display } from '@/lib/models/display'
import { Announcement } from '@/lib/models/announcement'
import { Substitution } from '@/lib/models/substitution'
import { Gallery } from '@/lib/models/gallery'
import { Iframe } from '@/lib/models/iframe'
import { CenterContent } from '@/lib/models/centerContent'
import { formatDate } from '@/lib/formatDate'
import * as api from '@/lib/api/apiResponse'

import { getWeatherData } from '@/lib/weather'

export async function GET() {
  await connectToDB()

  let display = await Display.findOne()
    .sort({ _id: -1 })
    .select(
      'leftContentType centerContentType rightContentType luckyNumber showNewsTicker colorTheme weatherCity weatherLat weatherLon showWeather countdownTitle countdownDate showCountdown countdownAutoHide countdownHideAfterDays',
    )
    .lean()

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
    })
    await defaultDisplay.save()
    display = defaultDisplay.toObject()
  }

  let weather = null
  if (display.showWeather !== false) {
    weather = await getWeatherData(
      display.weatherLat ?? 52.23,
      display.weatherLon ?? 21.01,
      display.weatherCity || 'Warszawa',
    )
  }

  const [announcements, substitutions, gallery, news, iframe, centerContent] =
    await Promise.all([
      Announcement.find({
        $or: [{ type: 'announcement' }, { type: { $exists: false } }, { type: null }],
      })
        .sort({ priority: -1, createdAt: -1 })
        .select('title content createdAt priority linkUrl')
        .lean(),

      Substitution.find()
        .sort({ date: -1, createdAt: -1 })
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
    ])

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
        countdown: {
          title: display.countdownTitle || '',
          date: display.countdownDate || '',
          autoHide,
          hideAfterDays,
          active: isCountdownActive,
        },
      },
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
      date: item.date ? new Date(item.date).toISOString().slice(0, 10) : '',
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
