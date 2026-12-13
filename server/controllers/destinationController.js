import Destination from '../models/Destination.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

export const list = asyncHandler(async (req, res) => {
  const { region, q } = req.query
  const filter = {}
  if (region) filter.region = region
  if (q) {
    filter.$or = [
      { name: { $regex: q, $options: 'i' } },
      { region: { $regex: q, $options: 'i' } },
      { short: { $regex: q, $options: 'i' } },
    ]
  }
  const items = await Destination.find(filter).sort({ createdAt: 1 })
  res.json({ success: true, count: items.length, items })
})

export const getOne = asyncHandler(async (req, res) => {
  const item = await Destination.findOne({ slug: req.params.slug })
  if (!item) throw new ApiError(404, 'Bu məkan tapılmadı.')
  res.json({ success: true, item })
})

export const create = asyncHandler(async (req, res) => {
  const item = await Destination.create(req.body)
  res.status(201).json({ success: true, item })
})

export const update = asyncHandler(async (req, res) => {
  const item = await Destination.findOneAndUpdate({ slug: req.params.slug }, req.body, {
    new: true,
    runValidators: true,
  })
  if (!item) throw new ApiError(404, 'Bu məkan tapılmadı.')
  res.json({ success: true, item })
})

export const remove = asyncHandler(async (req, res) => {
  const item = await Destination.findOneAndDelete({ slug: req.params.slug })
  if (!item) throw new ApiError(404, 'Bu məkan tapılmadı.')
  res.json({ success: true, message: 'Məkan silindi.' })
})
