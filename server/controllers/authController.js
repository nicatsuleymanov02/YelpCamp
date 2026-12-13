import User from '../models/User.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'
import { signToken } from '../middleware/auth.js'

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, phone, password, confirmPassword } = req.body

  if (password !== confirmPassword) {
    throw new ApiError(422, 'Şifrə təkrarı uyğun deyil.')
  }

  const exists = await User.findOne({ email: email.toLowerCase() })
  if (exists) throw new ApiError(409, 'Bu e-poçt ilə hesab artıq var.')

  const user = await User.create({ fullName, email, phone, password })
  const token = signToken(user)

  res.status(201).json({ success: true, token, user: user.toSafeJSON() })
})

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password')
  if (!user || !(await user.matchPassword(password))) {
    throw new ApiError(401, 'E-poçt və ya şifrə yanlışdır.')
  }

  const token = signToken(user)
  res.json({ success: true, token, user: user.toSafeJSON() })
})

export const me = asyncHandler(async (req, res) => {
  res.json({ success: true, user: req.user.toSafeJSON() })
})

export const updateProfile = asyncHandler(async (req, res) => {
  const { fullName, phone, email } = req.body

  if (email && email.toLowerCase() !== req.user.email) {
    const exists = await User.findOne({ email: email.toLowerCase(), _id: { $ne: req.user._id } })
    if (exists) throw new ApiError(409, 'Bu e-poçt başqa hesabda istifadə olunur.')
    req.user.email = email
  }
  if (fullName) req.user.fullName = fullName
  if (phone) req.user.phone = phone

  await req.user.save()
  res.json({ success: true, user: req.user.toSafeJSON() })
})
