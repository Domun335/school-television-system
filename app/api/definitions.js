import { z } from 'zod'

const CreateTextSchema = (name, maxLength) => {
  return z
    .string({ required_error: `${name} jest wymagane.` })
    .trim()
    .min(1, { message: `${name} nie może być puste.` })
    .max(maxLength, { message: `${name} może mieć maksymalnie ${maxLength} znaków.` })
}

export const IframeSchema = z.object({
  src: z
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
    .default(''),
  style: z
    .string()
    .max(500, 'Styl może mieć maksymalnie 500 znaków')
    .optional()
    .default(''),
})

export const NewsSchema = z.object({
  title: CreateTextSchema('Tytuł', 50),
  content: CreateTextSchema('Treść', 600),
})

export const AnnouncementSchema = z.object({
  title: CreateTextSchema('Tytuł', 50),
  content: CreateTextSchema('Treść', 600),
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
})
