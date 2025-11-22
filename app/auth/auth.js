'use server'

import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'
import bcrypt from 'bcryptjs'
import { createSession, deleteSession } from '@/app/auth/session'
import { UserSchema } from '@/app/auth/definitions'

export async function signup(state, formData) {
  await connectToDB()

  const validatedFields = UserSchema.safeParse({
    name: formData.get('name'),
    password: formData.get('password'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { name, password } = validatedFields.data

  const existingUser = await User.findOne({ name })
  if (existingUser) {
    return { message: 'Użytkownik z podaną nazwą już istnieje. Użyj innej nazwy.' }
  }

  const hashedPassword = await bcrypt.hash(password, 10)

  const newUser = new User({
    name,
    password: hashedPassword,
  })

  try {
    await newUser.save()
  } catch (error) {
    console.error('Signup error:', error)
    return { message: 'Wystąpił błąd podczas tworzenia konta' }
  }

  await createSession(newUser._id.toString())
}

export async function login(state, formData) {
  await connectToDB()

  const validatedFields = UserSchema.safeParse({
    name: formData.get('name'),
    password: formData.get('password'),
  })

  if (!validatedFields.success) {
    return {
      errors: validatedFields.error.flatten().fieldErrors,
    }
  }

  const { name, password } = validatedFields.data

  const user = await User.findOne({ name })
  if (!user) return { message: 'Nieprawidłowe dane logowania.' }

  const isPasswordValid = await bcrypt.compare(password, user.password)
  if (!isPasswordValid) return { message: 'Nieprawidłowe hasło.' }

  await createSession(user._id.toString())
}

export async function logout() {
  await deleteSession()
}
