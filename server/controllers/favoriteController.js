import Favorite from '../models/Favorite.js'
import Destination from '../models/Destination.js'
import Hotel from '../models/Hotel.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'

export const list = asyncHandler(async (req, res) => {
  const items = await Favorite.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json({ success: true, count: items.length, items })
})

export const add = asyncHandler(async (req, res) => {
  const { kind, slug } = req.body
  if (!['destination', 'hotel'].includes(kind)) {
    throw new ApiError(422, 'Növ: destination və ya hotel olmalıdır.')
  }
  if (!slug) throw new ApiError(422, 'Məkan və ya otel kodu lazımdır.')

  let doc
  let payload
  if (kind === 'destination') {
    doc = await Destination.findOne({ slug })
    if (!doc) throw new ApiError(404, 'Məkan tapılmadı.')
    payload = {
      kind,
      target: doc._id,
      slug: doc.slug,
      title: doc.name,
      image: doc.image,
      subtitle: doc.region,
      price: null,
    }
  } else {
    doc = await Hotel.findOne({ slug })
    if (!doc) throw new ApiError(404, 'Otel tapılmadı.')
    payload = {
      kind,
      target: doc._id,
      slug: doc.slug,
      title: doc.name,
      image: doc.image,
      subtitle: `${doc.city} · ${doc.stars} ulduz`,
      price: doc.price,
    }
  }

  const existing = await Favorite.findOne({ user: req.user._id, kind, slug })
  if (existing) return res.json({ success: true, item: existing, already: true })

  const item = await Favorite.create({ user: req.user._id, ...payload })
  res.status(201).json({ success: true, item })
})

export const toggle = asyncHandler(async (req, res) => {
  const { kind, slug } = req.body
  if (!['destination', 'hotel'].includes(kind)) {
    throw new ApiError(422, 'Növ: destination və ya hotel olmalıdır.')
  }
  const existing = await Favorite.findOneAndDelete({ user: req.user._id, kind, slug })
  if (existing) return res.json({ success: true, removed: true })

  let doc = null
  if (kind === 'destination') doc = await Destination.findOne({ slug })
  else doc = await Hotel.findOne({ slug })
  if (!doc) throw new ApiError(404, 'Obyekt tapılmadı.')

  const item = await Favorite.create({
    user: req.user._id,
    kind,
    target: doc._id,
    slug: doc.slug,
    title: doc.name,
    image: doc.image,
    subtitle: kind === 'destination' ? doc.region : `${doc.city} · ${doc.stars} ulduz`,
    price: kind === 'hotel' ? doc.price : null,
  })
  res.status(201).json({ success: true, item, removed: false })
})

export const removeBySlug = asyncHandler(async (req, res) => {
  const { kind, slug } = req.params
  const item = await Favorite.findOneAndDelete({ user: req.user._id, kind, slug })
  if (!item) throw new ApiError(404, 'Sevimli tapılmadı.')
  res.json({ success: true, message: 'Sevimlilərdən çıxarıldı.' })
})
