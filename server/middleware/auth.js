import jwt from 'jsonwebtoken'
import User from '../models/User.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

export const signToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  })

// Yalnız Authorization: Bearer <token> başlığı qəbul olunur.
export const protect = asyncHandler(async (req, res, next) => {
  const header = req.headers.authorization || ''
  if (!header.startsWith('Bearer ')) {
    throw new ApiError(401, 'Giriş tələb olunur. Zəhmət olmasa hesaba daxil olun.')
  }

  const token = header.slice(7)
  let payload
  try {
    payload = jwt.verify(token, process.env.JWT_SECRET)
  } catch {
    throw new ApiError(401, 'Sessiya bitib və ya token yanlışdır. Yenidən daxil olun.')
  }

  const user = await User.findById(payload.id)
  if (!user) throw new ApiError(401, 'İstifadəçi tapılmadı.')

  req.user = user
  next()
})

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== 'admin') {
    return next(new ApiError(403, 'Bu əməliyyat yalnız admin üçündür.'))
  }
  next()
}
