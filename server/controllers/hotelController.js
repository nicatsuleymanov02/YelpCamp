import Hotel from '../models/Hotel.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

export const list = asyncHandler(async (req, res) => {
  const { citySlug, q, sort } = req.query
  const filter = {}
  if (citySlug) filter.citySlug = citySlug
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { city: { $regex: q, $options: 'i' } },
      { summary: { $regex: q, $options: 'i' } },
    ]
  }

  const sorts = { cheapest: { price: 1 }, rating: { rating: -1 }, popular: { reviews: -1 } }
  const items = await Hotel.find(filter).sort(sorts[sort] || { createdAt: 1 })
  res.json({ success: true, count: items.length, items })
})

export const getOne = asyncHandler(async (req, res) => {
  const item = await Hotel.findOne({ slug: req.params.slug })
  if (!item) throw new ApiError(404, 'Bu otel tapılmadı.')
  res.json({ success: true, item })
})

export const create = asyncHandler(async (req, res) => {
  const item = await Hotel.create(req.body)
  res.status(201).json({ success: true, item })
})

export const update = asyncHandler(async (req, res) => {
  const item = await Hotel.findOneAndUpdate({ slug: req.params.slug }, req.body, {
    new: true,
    runValidators: true,
  })
  if (!item) throw new ApiError(404, 'Bu otel tapılmadı.')
  res.json({ success: true, item })
})

export const remove = asyncHandler(async (req, res) => {
  const item = await Hotel.findOneAndDelete({ slug: req.params.slug })
  if (!item) throw new ApiError(404, 'Bu otel tapılmadı.')
  res.json({ success: true, message: 'Otel silindi.' })
})
