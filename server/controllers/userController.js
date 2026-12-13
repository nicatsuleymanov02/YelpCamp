import User from '../models/User.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

export const list = asyncHandler(async (req, res) => {
  const users = await User.find().sort({ createdAt: -1 })
  res.json({ success: true, count: users.length, items: users.map((u) => u.toSafeJSON()) })
})

export const updateRole = asyncHandler(async (req, res) => {
  const { role } = req.body
  if (!['customer', 'admin'].includes(role)) throw new ApiError(422, 'Rol: customer və ya admin.')
  if (req.user._id.toString() === req.params.id) {
    throw new ApiError(422, 'Öz rolunuzu dəyişmək olmaz.')
  }
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true, runValidators: true })
  if (!user) throw new ApiError(404, 'İstifadəçi tapılmadı.')
  res.json({ success: true, user: user.toSafeJSON() })
})

export const remove = asyncHandler(async (req, res) => {
  if (req.user._id.toString() === req.params.id) {
    throw new ApiError(422, 'Öz hesabınızı silmək olmaz.')
  }
  const user = await User.findByIdAndDelete(req.params.id)
  if (!user) throw new ApiError(404, 'İstifadəçi tapılmadı.')
  res.json({ success: true, message: 'İstifadəçi silindi.' })
})
