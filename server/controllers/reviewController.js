import Review from '../models/Review.js'
import Destination from '../models/Destination.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

// Reytinq = demo başlanğıc reytinq + istifadəçi rəylərinin çəkili ortalaması.
async function refreshDestinationRating(destinationId) {
  if (!destinationId) return

  const destination = await Destination.findById(destinationId)
  if (!destination) return

  const stats = await Review.aggregate([
    { $match: { destination: destination._id } },
    {
      $group: {
        _id: '$destination',
        count: { $sum: 1 },
        sum: { $sum: '$rating' },
      },
    },
  ])

  const base = {
    rating: destination.seedRating || 0,
    count: destination.seedReviews || 0,
  }
  const mine = stats[0] || { count: 0, sum: 0 }
  const total = base.count + mine.count

  if (!total) {
    destination.rating = 0
    destination.reviews = 0
  } else {
    const weighted = (base.rating * base.count + mine.sum) / total
    destination.rating = Math.round(weighted * 10) / 10
    destination.reviews = total
  }
  await destination.save()
}

export const listAll = asyncHandler(async (req, res) => {
  const items = await Review.find()
    .populate('user', 'fullName email')
    .populate('destination', 'name slug')
    .sort({ createdAt: -1 })
  res.json({ success: true, count: items.length, items })
})

export const listByDestination = asyncHandler(async (req, res) => {
  const { slug } = req.params
  const destination = await Destination.findOne({ slug })
  if (!destination) throw new ApiError(404, 'Bu məkan tapılmadı.')

  const items = await Review.find({ destination: destination._id })
    .populate('user', 'fullName')
    .sort({ createdAt: -1 })
  res.json({ success: true, count: items.length, items })
})

export const create = asyncHandler(async (req, res) => {
  const { destinationSlug, tourSlug, rating, comment } = req.body

  let destination = null
  if (destinationSlug) {
    destination = await Destination.findOne({ slug: destinationSlug })
    if (!destination) throw new ApiError(404, 'Bu məkan tapılmadı.')
  }
  if (!destination && !tourSlug) throw new ApiError(422, 'Məkan və ya tur seçilməlidir.')

  const item = await Review.create({
    user: req.user._id,
    destination: destination?._id || null,
    tour: null,
    rating,
    comment,
  })

  await refreshDestinationRating(destination?._id)
  res.status(201).json({ success: true, item })
})

export const remove = asyncHandler(async (req, res) => {
  const item = await Review.findById(req.params.id)
  if (!item) throw new ApiError(404, 'Rəy tapılmadı.')

  const owner = item.user.toString() === req.user._id.toString()
  if (!owner && req.user.role !== 'admin') throw new ApiError(403, 'Bu rəyi silmək olmaz.')

  await item.deleteOne()
  await refreshDestinationRating(item.destination)
  res.json({ success: true, message: 'Rəy silindi.' })
})
