import mongoose from 'mongoose'

export async function initDatabase() {
  const DATABASE_URL =
    process.env.DATABASE_URL ?? 'mongodb://localhost:27017/blog'
  mongoose.connection.on('open', () => console.log('Connected to', DATABASE_URL))
  return await mongoose.connect(DATABASE_URL)
}