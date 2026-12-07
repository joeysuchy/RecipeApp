import bcrypt from 'bcrypt'
import jwt from 'jsonwebtoken'
import { User } from '../db/models/user.js'

export async function createUser({ username, password }) {
  if (!password) throw new Error('password is required')
  const hashedPassword = await bcrypt.hash(password, 10)
  const user = new User({ username, password: hashedPassword })
  return await user.save()
}

export async function loginUser({ username, password }) {
  const user = await User.findOne({ username })
  if (!user) throw new Error('invalid username or password')

  const isPasswordCorrect = await bcrypt.compare(password, user.password)
  if (!isPasswordCorrect) throw new Error('invalid username or password')

  const token = jwt.sign(
    { sub: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: '24h' },
  )
  return token
}