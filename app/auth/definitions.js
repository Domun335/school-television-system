import { z } from 'zod'

const passwordSchema = z
  .string()
  .min(8, { message: 'Hasło musi mieć co najmniej 8 znaków.' })
  .max(50, { message: 'Hasło nie może być dłuższe niż 50 znaków.' })
  .regex(/[a-zA-Z]/, { message: 'Hasło musi zawierać przynajmniej jedną literę.' })
  .regex(/[0-9]/, { message: 'Hasło musi zawierać przynajmniej jedną cyfrę.' })

const nameSchema = z
  .string()
  .min(1, { message: 'Nazwa nie może być pusta.' })
  .max(50, { message: 'Nazwa nie może być dłuższa niż 50 znaków.' })
  .trim()

export const UserSchema = z.object({
  name: nameSchema,
  password: passwordSchema,
  role: z.enum(['admin', 'editor']).default('editor'),
})

export const UserCreateSchema = z.object({
  name: nameSchema,
  password: passwordSchema,
  role: z.enum(['admin', 'editor']).optional().default('editor'),
})

export const UserUpdateSchema = z.object({
  name: nameSchema.optional(),
  password: passwordSchema.optional(),
  role: z.enum(['admin', 'editor']).optional(),
})
