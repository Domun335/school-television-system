import { z } from 'zod'

const CreateTextSchema = (name, maxLength) => {
  return z
    .string()
    .min(2, { message: `${name} musi mieć co najmniej 2 znaki.` })
    .max(maxLength, { message: `${name} musi mieć maksymalnie ${maxLength} znaków.` })
    .regex(/[a-zA-Z]/, { message: `${name} musi zawierać przynajmniej jedną literę.` })
    .trim()
}

export const IframeSchema = z.object({
  src: z.string().url('Nieprawidłowy URL iframe').or(z.literal('')),
  style: z
    .string()
    .max(500, 'Style może mieć maksymalnie 500 znaków')
    .optional()
    .default(''),
})

export const NewsSchema = z.object({
  title: CreateTextSchema('Tytuł', 50),
  content: CreateTextSchema('Treść', 500),
})

export const AnnouncementSchema = z.object({
  title: CreateTextSchema('Tytuł', 50),
  content: CreateTextSchema('Treść', 1000),
})

export const SubstitutionSchema = z.object({
  className: CreateTextSchema('Klasa', 25),
  teacher: CreateTextSchema('Nauczyciel', 50),
  subject: CreateTextSchema('Przedmiot', 100),
  replacement: CreateTextSchema('Zastępowany przedmiot', 100),
  room: z
    .string()
    .min(2, { message: 'Sala musi mieć co najmniej 2 znaki.' })
    .max(25, { message: 'Sala musi mieć maksymalnie 25 znaków.' })
    .trim(),
  startTime: z
    .string()
    .min(2, { message: 'Godzina rozpoczęcia musi mieć co najmniej 2 znaki.' })
    .max(25, { message: 'Godzina rozpoczęcia musi mieć maksymalnie 25 znaków.' })
    .trim(),
  endTime: z
    .string()
    .min(2, { message: 'Godzina zakończenia musi mieć co najmniej 2 znaki.' })
    .max(25, { message: 'Godzina zakończenia musi mieć maksymalnie 25 znaków.' })
    .trim(),
})
