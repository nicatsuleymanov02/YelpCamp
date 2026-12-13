import { body, param } from 'express-validator'

export const registerRules = [
  body('fullName').trim().isLength({ min: 2, max: 80 }).withMessage('Ad və soyad 2–80 simvol olmalıdır.'),
  body('email').trim().isEmail().withMessage('Düzgün e-poçt yazın.').normalizeEmail(),
  body('phone')
    .trim()
    .matches(/^\+?[0-9\s()-]{7,20}$/)
    .withMessage('Telefon nömrəsi düzgün deyil.'),
  body('password').isLength({ min: 6 }).withMessage('Şifrə ən azı 6 simvol olmalıdır.'),
  body('confirmPassword').isLength({ min: 6 }).withMessage('Şifrə təkrarı lazımdır.'),
]

export const loginRules = [
  body('email').trim().isEmail().withMessage('Düzgün e-poçt yazın.').normalizeEmail(),
  body('password').notEmpty().withMessage('Şifrə lazımdır.'),
]

export const profileRules = [
  body('fullName')
    .optional()
    .trim()
    .isLength({ min: 2, max: 80 })
    .withMessage('Ad və soyad 2–80 simvol olmalıdır.'),
  body('phone')
    .optional()
    .trim()
    .matches(/^\+?[0-9\s()-]{7,20}$/)
    .withMessage('Telefon nömrəsi düzgün deyil.'),
  body('email').optional().trim().isEmail().withMessage('Düzgün e-poçt yazın.').normalizeEmail(),
]

export const slugParam = [param('slug').isSlug().withMessage('Yanlış məkan kodu.')]
export const idParam = [param('id').isMongoId().withMessage('Yanlış identifikator.')]

const cardRule = body('card')
  .optional()
  .isObject()
  .withMessage('Ödəniş məlumatı düzgün deyil.')

const phoneRule = body('contactPhone')
  .trim()
  .matches(/^\+?[0-9\s()-]{7,20}$/)
  .withMessage('Əlaqə nömrəsi düzgün deyil.')

export const bookingRules = [
  body('tourId').optional().isMongoId().withMessage('Yanlış tur identifikatoru.'),
  body('tourSlug').optional().isString(),
  body('date').isISO8601().withMessage('Tarix lazımdır.'),
  body('guests').isInt({ min: 1, max: 20 }).withMessage('Nəfər sayı 1–20 arası olmalıdır.'),
  phoneRule,
  cardRule,
  body('notes').optional().isLength({ max: 500 }).withMessage('Qeyd çox uzundur.'),
]

export const hotelBookingRules = [
  body('hotelId').optional().isMongoId().withMessage('Yanlış otel identifikatoru.'),
  body('hotelSlug').optional().isString(),
  body('checkIn').isISO8601().withMessage('Giriş tarixi lazımdır.'),
  body('checkOut').isISO8601().withMessage('Çıxış tarixi lazımdır.'),
  body('guests').isInt({ min: 1, max: 20 }).withMessage('Qonaq sayı 1–20 arası olmalıdır.'),
  body('rooms').optional().isInt({ min: 1, max: 10 }).withMessage('Otaq sayı 1–10 arası olmalıdır.'),
  body('roomType').optional().isString().isLength({ max: 40 }),
  phoneRule,
  cardRule,
  body('notes').optional().isLength({ max: 500 }).withMessage('Qeyd çox uzundur.'),
]

export const favoriteRules = [
  body('kind').isIn(['destination', 'hotel']).withMessage('Növ düzgün deyil.'),
  body('slug').trim().isLength({ min: 2, max: 80 }).withMessage('Kod lazımdır.'),
]

export const reviewRules = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Reytinq 1–5 arası olmalıdır.'),
  body('comment').trim().isLength({ min: 3, max: 800 }).withMessage('Rəy 3–800 simvol olmalıdır.'),
]
