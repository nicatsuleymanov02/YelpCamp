import { Router } from 'express'

import * as auth from '../controllers/authController.js'
import * as destinations from '../controllers/destinationController.js'
import * as tours from '../controllers/tourController.js'
import * as hotels from '../controllers/hotelController.js'
import * as bookings from '../controllers/bookingController.js'
import * as reviews from '../controllers/reviewController.js'
import * as users from '../controllers/userController.js'
import * as favorites from '../controllers/favoriteController.js'
import * as notifications from '../controllers/notificationController.js'

import { protect, adminOnly } from '../middleware/auth.js'
import { validate } from '../middleware/error.js'
import {
  registerRules,
  loginRules,
  profileRules,
  slugParam,
  idParam,
  bookingRules,
  hotelBookingRules,
  favoriteRules,
  reviewRules,
} from '../middleware/validators.js'

const router = Router()

/* ---------- Auth ---------- */
router.post('/auth/register', registerRules, validate, auth.register)
router.post('/auth/login', loginRules, validate, auth.login)
router.get('/auth/me', protect, auth.me)
router.patch('/auth/me', protect, profileRules, validate, auth.updateProfile)

/* ---------- Destinations ---------- */
router.get('/destinations', destinations.list)
router.get('/destinations/:slug', slugParam, validate, destinations.getOne)
router.post('/destinations', protect, adminOnly, destinations.create)
router.put('/destinations/:slug', protect, adminOnly, slugParam, validate, destinations.update)
router.delete('/destinations/:slug', protect, adminOnly, slugParam, validate, destinations.remove)

/* ---------- Tours ---------- */
router.get('/tours', tours.list)
router.get('/tours/:slug', tours.getOne)
router.post('/tours', protect, adminOnly, tours.create)
router.put('/tours/:slug', protect, adminOnly, tours.update)
router.delete('/tours/:slug', protect, adminOnly, tours.remove)

/* ---------- Hotels ---------- */
router.get('/hotels', hotels.list)
router.get('/hotels/:slug', hotels.getOne)
router.post('/hotels', protect, adminOnly, hotels.create)
router.put('/hotels/:slug', protect, adminOnly, hotels.update)
router.delete('/hotels/:slug', protect, adminOnly, hotels.remove)

/* ---------- Bookings ---------- */
router.post('/bookings', protect, (req, res, next) => {
  const rules = req.body.hotelSlug || req.body.hotelId ? hotelBookingRules : bookingRules
  return Promise.all(rules.map((r) => r.run(req))).then(() => validate(req, res, next))
}, bookings.create)
router.post('/bookings/tour', protect, bookingRules, validate, bookings.createTourBooking)
router.post('/bookings/hotel', protect, hotelBookingRules, validate, bookings.createHotelBooking)
router.get('/bookings/my', protect, bookings.myBookings)
router.get('/bookings', protect, adminOnly, bookings.listAll)
router.get('/bookings/:id', protect, idParam, validate, bookings.getOne)
router.patch('/bookings/:id/status', protect, adminOnly, idParam, validate, bookings.updateStatus)
router.patch('/bookings/:id/cancel', protect, idParam, validate, bookings.cancel)
router.delete('/bookings/:id', protect, adminOnly, idParam, validate, bookings.remove)

/* ---------- Favorites ---------- */
router.get('/favorites', protect, favorites.list)
router.post('/favorites', protect, favoriteRules, validate, favorites.add)
router.post('/favorites/toggle', protect, favoriteRules, validate, favorites.toggle)
router.delete('/favorites/:kind/:slug', protect, favorites.removeBySlug)

/* ---------- Notifications ---------- */
router.get('/notifications', protect, notifications.list)
router.patch('/notifications/read-all', protect, notifications.markAllRead)
router.patch('/notifications/:id/read', protect, idParam, validate, notifications.markRead)
router.delete('/notifications/:id', protect, idParam, validate, notifications.remove)

/* ---------- Reviews ---------- */
router.get('/destinations/:slug/reviews', reviews.listByDestination)
router.get('/reviews', protect, adminOnly, reviews.listAll)
router.post('/reviews', protect, reviewRules, validate, reviews.create)
router.delete('/reviews/:id', protect, idParam, validate, reviews.remove)

/* ---------- Users (admin) ---------- */
router.get('/users', protect, adminOnly, users.list)
router.patch('/users/:id/role', protect, adminOnly, idParam, validate, users.updateRole)
router.delete('/users/:id', protect, adminOnly, idParam, validate, users.remove)

export default router
