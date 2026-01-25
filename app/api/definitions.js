import { z } from 'zod'

const CreateTextSchema = (name, maxLength) => {
  return z
    .string()
    .min(2, { message: `${name} musi mieć co najmniej 2 znaki.` })
    .max(maxLength, { message: `${name} musi mieć maksymalnie ${maxLength} znaków.` })
    .regex(/[a-zA-Z]/, { message: `${name} musi zawierać przynajmniej jedną literę.` })
    .trim()
}

export const NewsSchema = z.object({
  title: CreateTextSchema('Tytuł', 50),
  content: CreateTextSchema('Treść', 500),
})
