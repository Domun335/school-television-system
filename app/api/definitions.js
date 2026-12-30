import { z } from 'zod'

const CreateTextSchema = (name, maxLength) => {
  return z
    .string({ required_error: `${name} jest wymagane.` })
    .trim()
    .min(1, { message: `${name} nie może być puste.` })
    .max(maxLength, { message: `${name} może mieć maksymalnie ${maxLength} znaków.` })
}

const isSafeWebUrl = (val) => {
  if (!val) return true
  try {
    const url = new URL(val)
    // Allow http/https including local LAN/intranet school addresses
    return url.protocol === 'http:' || url.protocol === 'https:'
  } catch {
    return false
  }
}

const isOptionalDateString = (val) => {
  if (!val) return true
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(val)
  if (!match) return false
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  const date = new Date(year, month - 1, day)
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  )
}

export const IframeSchema = z.object({
  src: z
    .string()
    .trim()
    .refine(isSafeWebUrl, {
      message: 'Nieprawidłowy adres URL (musi zaczynać się od http:// lub https://)',
    })
    .default(''),
  style: z
    .string()
    .max(500, 'Styl może mieć maksymalnie 500 znaków')
    .refine(
      (val) => !val || !/[<>]|javascript:|expression\(|url\(|behavior:|@import/i.test(val),
      { message: 'Styl zawiera niedozwolone znaki lub dyrektywy.' },
    )
    .optional()
    .default(''),
})

const isTimeString = (val) => /^([01]\d|2[0-3]):[0-5]\d$/.test(val)

export const DisplayUpdateSchema = z.object({
  leftContentType: z.enum(['none', 'announcement', 'substitutions', 'gallery', 'iframe']).optional(),
  centerContentType: z.enum(['none', 'presentation', 'image', 'video']).optional(),
  rightContentType: z.enum(['none', 'announcement', 'substitutions', 'gallery', 'iframe']).optional(),
  showNewsTicker: z.boolean().optional(),
  colorTheme: z.enum(['amber', 'blue', 'emerald', 'rose', 'violet', 'cyan', 'orange']).optional(),
  weatherCity: z.string().trim().max(80).optional(),
  weatherLat: z.coerce.number().min(-90).max(90).optional(),
  weatherLon: z.coerce.number().min(-180).max(180).optional(),
  showWeather: z.boolean().optional(),
  countdownTitle: z.string().trim().max(100).optional(),
  countdownDate: z
    .string()
    .trim()
    .refine(isOptionalDateString, { message: 'Nieprawidłowy format daty (RRRR-MM-DD)' })
    .optional(),
  showCountdown: z.boolean().optional(),
  countdownAutoHide: z.boolean().optional(),
  countdownHideAfterDays: z.coerce.number().int().min(0).max(365).optional(),
  showBellCountdown: z.boolean().optional(),
  urgentActive: z.boolean().optional(),
  urgentMessage: z.string().trim().max(300).optional(),
  urgentMode: z.enum(['banner', 'fullscreen']).optional(),
  nightModeEnabled: z.boolean().optional(),
  schoolStartTime: z
    .string()
    .trim()
    .refine(isTimeString, { message: 'Nieprawidłowa godzina (GG:MM)' })
    .optional(),
  schoolEndTime: z
    .string()
    .trim()
    .refine(isTimeString, { message: 'Nieprawidłowa godzina (GG:MM)' })
    .optional(),
  nightModeWeekends: z.boolean().optional(),
  autoLuckyNumber: z.boolean().optional(),
  autoLuckyNumberMax: z.coerce.number().int().min(1).max(99).optional(),
  autoLuckyNumberTime: z
    .string()
    .trim()
    .refine(isTimeString, { message: 'Nieprawidłowa godzina (GG:MM)' })
    .optional(),
})

export const NewsSchema = z.object({
  title: CreateTextSchema('Tytuł', 50),
  content: CreateTextSchema('Treść', 600),
})

export const AnnouncementSchema = z.object({
  title: CreateTextSchema('Tytuł', 50),
  content: CreateTextSchema('Treść', 1000),
  linkUrl: z
    .string()
    .trim()
    .refine(
      (val) => {
        if (!val) return true
        try {
          const url = new URL(val)
          return url.protocol === 'http:' || url.protocol === 'https:'
        } catch {
          return false
        }
      },
      { message: 'Nieprawidłowy adres URL (musi zaczynać się od http:// lub https://)' },
    )
    .optional()
    .default(''),
  expiresAt: z
    .string()
    .trim()
    .refine(isOptionalDateString, { message: 'Nieprawidłowa data wygaśnięcia (RRRR-MM-DD)' })
    .optional()
    .default(''),
})

export const SubstitutionSchema = z.object({
  className: CreateTextSchema('Klasa', 30),
  teacher: CreateTextSchema('Nauczyciel', 70),
  subject: CreateTextSchema('Przedmiot', 120),
  replacement: CreateTextSchema('Zastępowany przedmiot', 120),
  room: z
    .string()
    .trim()
    .max(30, { message: 'Sala może mieć maksymalnie 30 znaków.' })
    .optional()
    .default(''),
  startTime: z
    .string()
    .trim()
    .min(1, { message: 'Godzina rozpoczęcia nie może być pusta.' })
    .max(30, { message: 'Godzina rozpoczęcia może mieć maksymalnie 30 znaków.' }),
  endTime: z
    .string()
    .trim()
    .min(1, { message: 'Godzina zakończenia nie może być pusta.' })
    .max(30, { message: 'Godzina zakończenia może mieć maksymalnie 30 znaków.' }),
  lessonNumber: z
    .preprocess(
      (val) => (val === '' || val === null || val === undefined ? null : Number(val)),
      z.number().int().min(1).max(15).nullable().optional(),
    )
    .optional(),
  note: z
    .string()
    .trim()
    .max(300, { message: 'Uwagi mogą mieć maksymalnie 300 znaków.' })
    .optional()
    .default(''),
  date: z
    .string()
    .trim()
    .refine(isOptionalDateString, { message: 'Nieprawidłowa data zastępstwa (RRRR-MM-DD)' })
    .optional()
    .default(''),
})
