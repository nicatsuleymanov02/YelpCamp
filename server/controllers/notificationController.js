import Notification from '../models/Notification.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

export const list = asyncHandler(async (req, res) => {
  const items = await Notification.find({ user: req.user._id }).sort({ createdAt: -1 }).limit(50)
  const unread = await Notification.countDocuments({ user: req.user._id, read: false })
  res.json({ success: true, count: items.length, unread, items })
})

export const markRead = asyncHandler(async (req, res) => {
  const item = await Notification.findOne({ _id: req.params.id, user: req.user._id })
  if (!item) throw new ApiError(404, 'Bildiriş tapılmadı.')
  item.read = true
  await item.save()
  res.json({ success: true, item })
})

export const markAllRead = asyncHandler(async (req, res) => {
  await Notification.updateMany({ user: req.user._id, read: false }, { read: true })
  res.json({ success: true, message: 'Bütün bildirişlər oxundu.' })
})

export const remove = asyncHandler(async (req, res) => {
  const item = await Notification.findOneAndDelete({ _id: req.params.id, user: req.user._id })
  if (!item) throw new ApiError(404, 'Bildiriş tapılmadı.')
  res.json({ success: true, message: 'Bildiriş silindi.' })
})
