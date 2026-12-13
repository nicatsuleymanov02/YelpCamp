import express from 'express'
import cors from 'cors'
import helmet from 'helmet'
import rateLimit from 'express-rate-limit'

import apiRoutes from './routes/index.js'
import { notFound, errorHandler } from './middleware/error.js'

const app = express()

const allowedOrigins = (process.env.CLIENT_URL || 'http://127.0.0.1:5173,http://localhost:5173')
  .split(',')
  .map((o) => o.trim())

app.use(helmet({ crossOriginResourcePolicy: false }))
app.use(
  cors({
    origin(origin, callback) {
      if (!origin || allowedOrigins.includes(origin)) return callback(null, true)
      return callback(new Error('CORS: bu mənbəyə icazə yoxdur.'))
    },
  })
)
app.use(express.json({ limit: '100kb' }))

// Brute-force qarşı: giriş və qeydiyyat üçün limit.
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 40,
  standardHeaders: true,
  legacyHeaders: false,
  message: { success: false, message: 'Çox cəhd. 15 dəqiqə sonra yenidən yoxlayın.' },
})
app.use('/api/auth', authLimiter)

app.get('/api/health', (req, res) => {
  res.json({ success: true, status: 'ok', time: new Date().toISOString() })
})

app.use('/api', apiRoutes)

app.use(notFound)
app.use(errorHandler)

export default app
