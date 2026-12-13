import Tour from '../models/Tour.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

export const list = asyncHandler(async (req, res) => {
  const { type, citySlug, featured, q } = req.query
  const filter = {}
  if (type) filter.type = type
  if (citySlug) filter.citySlug = citySlug
  if (featured === 'true') filter.featured = true
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: 'i' } },
      { summary: { $regex: q, $options: 'i' } },
      { city: { $regex: q, $options: 'i' } },
    ]
  }
  const items = await Tour.find(filter).sort({ createdAt: 1 })
  res.json({ success: true, count: items.length, items })
})

export const getOne = asyncHandler(async (req, res) => {
  const item = await Tour.findOne({ slug: req.params.slug })
  if (!item) throw new ApiError(404, 'Bu tur tapılmadı.')
  res.json({ success: true, item })
})

export const create = asyncHandler(async (req, res) => {
  const item = await Tour.create(req.body)
  res.status(201).json({ success: true, item })
})

export const update = asyncHandler(async (req, res) => {
  const item = await Tour.findOneAndUpdate({ slug: req.params.slug }, req.body, {
    new: true,
    runValidators: true,
  })
  if (!item) throw new ApiError(404, 'Bu tur tapılmadı.')
  res.json({ success: true, item })
})

export const remove = asyncHandler(async (req, res) => {
  const item = await Tour.findOneAndDelete({ slug: req.params.slug })
  if (!item) throw new ApiError(404, 'Bu tur tapılmadı.')
  res.json({ success: true, message: 'Tur silindi.' })
})
