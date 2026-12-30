'use server'

import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import bcrypt from 'bcryptjs'
import { createSession, deleteSession } from '@/app/auth/session'
import { UserCreateSchema } from '@/app/auth/definitions'
import { anyUserExist, invalidateUserCache } from '@/lib/userUtils'
import { rateLimit } from '@/lib/rateLimit'
import { logAudit } from '@/lib/models/auditLog'

export async function signup(state, formData) {
  await connectToDB()

  if (await anyUserExist()) {
    return { message: 'Rejestracja pierwszego użytkownika została już zakończona.' }
  }

  const name = formData.get('name')
  const password = formData.get('password')

  const rateCheck = rateLimit(`signup:${name || 'unknown'}`, 10, 60000)
  if (!rateCheck.success) {
    return { message: 'Zbyt wiele prób. Odczekaj chwilę.' }
  }

  const validatedFields = UserCreateSchema.safeParse({
    name,
    password,
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { name: validName, password: validPassword } = validatedFields.data

  const existingUser = await User.findOne({ name: validName })
  if (existingUser) {
    return { message: 'Użytkownik z podaną nazwą już istnieje. Użyj innej nazwy.' }
  }

  const hashedPassword = await bcrypt.hash(validPassword, 10)

  const newUser = new User({
    name: validName,
    password: hashedPassword,
    role: 'admin',
  })

  try {
    await newUser.save()
    invalidateUserCache()
    await logAudit({
      userId: newUser._id,
      userName: validName,
      action: 'CREATE',
      resource: 'User',
      resourceId: newUser._id.toString(),
      details: `Stworzono administratora: ${validName}`,
    })
  } catch (error) {
    console.error('Signup error:', error)
    return { message: 'Wystąpił błąd podczas tworzenia konta' }
  }

  await createSession(newUser._id.toString(), 'admin')
}

export async function login(state, formData) {
  await connectToDB()

  const name = formData.get('name')
  const password = formData.get('password')

  if (typeof name !== 'string' || typeof password !== 'string' || !name.trim() || !password) {
    return { message: 'Nieprawidłowa nazwa użytkownika lub hasło.' }
  }

  const trimmedName = name.trim()

  const rateCheck = rateLimit(`login:${trimmedName}`, 10, 60000)
  if (!rateCheck.success) {
    return { message: 'Zbyt wiele nieudanych prób logowania. Odczekaj minutę.' }
  }

  const user = await User.findOne({ name: trimmedName })
  if (!user) return { message: 'Nieprawidłowa nazwa użytkownika lub hasło.' }

  const isPasswordValid = await bcrypt.compare(password, user.password)
  if (!isPasswordValid) return { message: 'Nieprawidłowa nazwa użytkownika lub hasło.' }

  await logAudit({
    userId: user._id,
    userName: user.name,
    action: 'LOGIN',
    resource: 'Auth',
    details: `Użytkownik ${user.name} zalogował się`,
  })

  await createSession(user._id.toString(), user.role || 'editor')
}

export async function logout() {
  await deleteSession()
}
