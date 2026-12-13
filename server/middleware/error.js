import { validationResult } from 'express-validator'
import { ApiError } from '../utils/ApiError.js'

export function validate(req, res, next) {
  const result = validationResult(req)
  if (!result.isEmpty()) {
    const details = result.array().map((e) => ({ field: e.path, message: e.msg }))
    return next(new ApiError(422, details[0].message, details))
  }
  next()
}

export function notFound(req, res, next) {
  next(new ApiError(404, `Marşrut tapılmadı: ${req.method} ${req.originalUrl}`))
}

// eslint-disable-next-line no-unused-vars
export function errorHandler(err, req, res, next) {
  let status = err.statusCode || 500
  let message = err.message || 'Serverdə xəta baş verdi.'
  let details = err.details || null

  if (err.name === 'ValidationError') {
    status = 422
    details = Object.values(err.errors).map((e) => ({ field: e.path, message: e.message }))
    message = details[0]?.message || 'Məlumat düzgün deyil.'
  }

  if (err.name === 'CastError') {
    status = 400
    message = 'Yanlış identifikator formatı.'
  }

  if (err.code === 11000) {
    status = 409
    const field = Object.keys(err.keyValue || {})[0] || 'sahə'
    message = `Bu ${field} artıq mövcuddur.`
  }

  if (status >= 500) console.error('[server error]', err)

  res.status(status).json({ success: false, message, details })
}
