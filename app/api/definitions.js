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
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false
    const host = url.hostname.toLowerCase()
    if (host === 'localhost' || host === '127.0.0.1' || host === '::1' || host === '0.0.0.0') {
      return false
    }
    if (/^10\.\d{1,3}\.\d{1,3}\.\d{1,3}$/.test(host)) return false
    if (/^192\.168\.\d{1,3}\.\d{1,3}$/.test(host)) return false
    if (/^172\.(1[6-9]|2\d|3[0-1])\.\d{1,3}\.\d{1,3}$/.test(host)) return false
    if (/^169\.254\.\d{1,3}\.\d{1,3}$/.test(host)) return false
    return true
  } catch {
    return false
  }
}

export const IframeSchema = z.object({
  src: z
    .string()
    .trim()
    .refine(isSafeWebUrl, {
      message: 'Nieprawidłowy lub niedozwolony adres URL (musi zaczynać się od http:// lub https:// i prowadzić do domeny publicznej)',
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
})

export const SubstitutionSchema = z.object({
  className: CreateTextSchema('Klasa', 30),
  teacher: CreateTextSchema('Nauczyciel', 70),
  subject: CreateTextSchema('Przedmiot', 120),
  replacement: CreateTextSchema('Zastępowany przedmiot', 120),
  room: z
    .string()
    .trim()
    .min(1, { message: 'Sala nie może być pusta.' })
    .max(30, { message: 'Sala może mieć maksymalnie 30 znaków.' }),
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
})
