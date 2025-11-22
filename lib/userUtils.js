import { connectToDB } from '@/lib/mongoose'
import { User } from '@/lib/models/user'

export async function anyUserExist() {
  await connectToDB()
  const count = await User.countDocuments({})
  return count > 0
}
