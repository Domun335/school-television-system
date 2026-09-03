import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'

let cachedUserExists = null
let lastCheckedAt = 0

export async function anyUserExist() {
  const now = Date.now()
  if (cachedUserExists === true && now - lastCheckedAt < 30000) {
    return true
  }

  await connectToDB()
  const count = await User.countDocuments({})
  cachedUserExists = count > 0
  lastCheckedAt = now
  return cachedUserExists
}

export function invalidateUserCache() {
  cachedUserExists = null
  lastCheckedAt = 0
}
