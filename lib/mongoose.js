import mongoose from 'mongoose'

const MONGODB_URI = process.env.MONGODB_URI

if (!MONGODB_URI) {
  throw new Error('MONGODB_URI nie jest zdefinowane w pliku .env')
}

let cached = global.mongoose || { conn: null, promise: null }

export async function connectToDB() {
  if (cached.conn) return cached.conn

  if (!cached.promise) {
    cached.promise = mongoose.connect(MONGODB_URI).catch((err) => {
      cached.promise = null
      throw err
    })
  }

  cached.conn = await cached.promise
  global.mongoose = cached
  return cached.conn
}
