import Booking from '../models/Booking.js'
import Tour from '../models/Tour.js'
import Hotel from '../models/Hotel.js'
import Notification from '../models/Notification.js'
import User from '../models/User.js'
import { ApiError, asyncHandler } from '../utils/ApiError.js'
import { nightsBetween, roomPrice } from '../utils/pricing.js'
import { cardBrand, digitsOnly, validateCard } from '../../shared/card.js'

// Kart verilibsə yoxlanılır və sifariş ödənilmiş sayılır. Verilməyibsə ödənişsiz qalır.
function paymentFields(card) {
  if (!card) return {}
  const error = validateCard(card)
  if (error) throw new ApiError(422, error)
  const number = digitsOnly(card.number)
  return {
    paymentStatus: 'paid',
    cardBrand: cardBrand(number),
    cardLast4: number.slice(-4),
    paidAt: new Date(),
  }
}

const parseDate = (value, label) => {
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) throw new ApiError(422, `${label} düzgün deyil.`)
  return date
}

const startOfToday = () => {
  const d = new Date()
  d.setHours(0, 0, 0, 0)
  return d
}

async function notify(userId, title, body, link = '/hesab') {
  return Notification.create({ user: userId, title, body, link })
}

async function notifyAdmins(title, body) {
  const admins = await User.find({ role: 'admin' }).select('_id')
  if (!admins.length) return
  await Notification.insertMany(
    admins.map((a) => ({ user: a._id, title, body, link: '/admin' }))
  )
}

/* ---------- Tur sifarişi ---------- */
export const createTourBooking = asyncHandler(async (req, res) => {
  const { tourId, tourSlug, date, guests, contactPhone, notes } = req.body

  const tour = tourId
    ? await Tour.findById(tourId)
    : await Tour.findOne({ slug: String(tourSlug || '').toLowerCase() })

  if (!tour) throw new ApiError(404, 'Tur tapılmadı.')

  const when = parseDate(date, 'Tarix')
  if (when < startOfToday()) throw new ApiError(422, 'Keçmiş tarix üçün sifariş vermək olmaz.')

  const count = Number(guests)
  const payment = paymentFields(req.body.card)
  const booking = await Booking.create({
    user: req.user._id,
    kind: 'tour',
    title: tour.title,
    tour: tour._id,
    tourTitle: tour.title,
    date: when,
    guests: count,
    contactPhone,
    notes: notes || '',
    totalPrice: tour.price * count,
    ...payment,
  })

  await notify(
    req.user._id,
    'Tur sifarişi qeydə alındı',
    `${tour.title} — ${when.toLocaleDateString('az-AZ')}, ${count} nəfər.${
      payment.paymentStatus === 'paid' ? ` Ödəniş: kart •••• ${payment.cardLast4}.` : ''
    }`,
    '/hesab?tab=bookings'
  )
  await notifyAdmins('Yeni tur sifarişi', `${req.user.fullName}: ${tour.title}`)

  res.status(201).json({ success: true, item: booking })
})

/* ---------- Otel rezervasiyası ---------- */
export const createHotelBooking = asyncHandler(async (req, res) => {
  const { hotelId, hotelSlug, checkIn, checkOut, guests, rooms, roomType, contactPhone, notes } =
    req.body

  const hotel = hotelId
    ? await Hotel.findById(hotelId)
    : await Hotel.findOne({ slug: String(hotelSlug || '').toLowerCase() })

  if (!hotel) throw new ApiError(404, 'Otel tapılmadı.')

  const from = parseDate(checkIn, 'Giriş tarixi')
  const to = parseDate(checkOut, 'Çıxış tarixi')
  if (from < startOfToday()) throw new ApiError(422, 'Giriş tarixi keçmişdə ola bilməz.')
  if (to <= from) throw new ApiError(422, 'Çıxış tarixi girişdən sonra olmalıdır.')

  const nights = nightsBetween(from, to)
  if (!nights) throw new ApiError(422, 'Qalma müddəti ən azı 1 gecə olmalıdır.')

  const roomCount = Math.max(1, Number(rooms) || 1)
  const count = Math.max(1, Number(guests) || 1)
  const perNight = roomPrice(hotel, roomType)
  const payment = paymentFields(req.body.card)

  const booking = await Booking.create({
    user: req.user._id,
    kind: 'hotel',
    title: hotel.name,
    hotel: hotel._id,
    checkIn: from,
    checkOut: to,
    nights,
    rooms: roomCount,
    roomType: roomType || 'Standart',
    guests: count,
    contactPhone,
    notes: notes || '',
    totalPrice: perNight * nights * roomCount,
    status: 'pending',
    ...payment,
  })

  await notify(
    req.user._id,
    'Otel rezervasiyası qeydə alındı',
    `${hotel.name} — ${nights} gecə, ${count} qonaq.${
      payment.paymentStatus === 'paid' ? ` Ödəniş: kart •••• ${payment.cardLast4}.` : ''
    }`,
    '/hesab?tab=bookings'
  )
  await notifyAdmins('Yeni otel rezervasiyası', `${req.user.fullName}: ${hotel.name}`)

  res.status(201).json({ success: true, item: booking })
})

/* ---------- Ümumi yarat (köhnə /bookings üçün) ---------- */
export const create = asyncHandler(async (req, res, next) => {
  if (req.body.hotelSlug || req.body.hotelId) return createHotelBooking(req, res, next)
  return createTourBooking(req, res, next)
})

/* ---------- Siyahılar ---------- */
export const myBookings = asyncHandler(async (req, res) => {
  const items = await Booking.find({ user: req.user._id }).sort({ createdAt: -1 })
  res.json({ success: true, count: items.length, items })
})

export const listAll = asyncHandler(async (req, res) => {
  const { status, kind } = req.query
  const filter = {}
  if (status) filter.status = status
  if (kind) filter.kind = kind
  const items = await Booking.find(filter)
    .populate('user', 'fullName email phone')
    .populate('tour', 'title city price')
    .populate('hotel', 'name city price')
    .sort({ createdAt: -1 })
  res.json({ success: true, count: items.length, items })
})

export const getOne = asyncHandler(async (req, res) => {
  const item = await Booking.findById(req.params.id).populate('tour hotel')
  if (!item) throw new ApiError(404, 'Sifariş tapılmadı.')
  const owner = item.user.toString() === req.user._id.toString()
  if (!owner && req.user.role !== 'admin') throw new ApiError(403, 'Bu sifarişə giriş yoxdur.')
  res.json({ success: true, item })
})

/* ---------- Status və ləğv ---------- */
export const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body
  if (!['pending', 'confirmed', 'cancelled'].includes(status)) {
    throw new ApiError(422, 'Status: pending, confirmed və ya cancelled olmalıdır.')
  }
  const item = await Booking.findByIdAndUpdate(
    req.params.id,
    { status },
    { new: true, runValidators: true }
  )
  if (!item) throw new ApiError(404, 'Sifariş tapılmadı.')

  const labels = { pending: 'Gözləmədə', confirmed: 'Təsdiqləndi', cancelled: 'Ləğv edildi' }
  await notify(
    item.user,
    `Sifariş statusu: ${labels[status]}`,
    `${item.title} — ${labels[status]}.`,
    '/hesab?tab=bookings'
  )

  res.json({ success: true, item })
})

export const cancel = asyncHandler(async (req, res) => {
  const item = await Booking.findById(req.params.id)
  if (!item) throw new ApiError(404, 'Sifariş tapılmadı.')

  const owner = item.user.toString() === req.user._id.toString()
  if (!owner && req.user.role !== 'admin') throw new ApiError(403, 'Bu sifarişi ləğv etmək olmaz.')
  if (item.status === 'cancelled') throw new ApiError(422, 'Sifariş artıq ləğv edilib.')

  item.status = 'cancelled'
  await item.save()

  await notify(item.user, 'Sifariş ləğv edildi', `${item.title} ləğv edildi.`, '/hesab?tab=bookings')

  res.json({ success: true, item })
})

export const remove = asyncHandler(async (req, res) => {
  const item = await Booking.findByIdAndDelete(req.params.id)
  if (!item) throw new ApiError(404, 'Sifariş tapılmadı.')
  res.json({ success: true, message: 'Sifariş silindi.' })
})
