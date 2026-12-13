import 'dotenv/config'
import crypto from 'node:crypto'
import app from './app.js'
import { connectDB } from './config/db.js'
import { seedIfEmpty } from './seed.js'

// Bəzi shell-lərdə PORT=0 olaraq gəlir; ona görə ayrıca API_PORT istifadə olunur.
const PORT = Number(process.env.API_PORT || 4000)

if (!process.env.JWT_SECRET) {
  process.env.JWT_SECRET = crypto.randomBytes(48).toString('hex')
  console.warn('⚠️  JWT_SECRET verilməyib. Müvəqqəti açar yaradıldı (server yenidən başladıqda sessiyalar bitir).')
}

async function start() {
  await connectDB()
  await seedIfEmpty()

  app.listen(PORT, '127.0.0.1', () => {
    console.log(`✅ YelpCamp API hazırdır: http://127.0.0.1:${PORT}/api`)
  })
}

start().catch((err) => {
  console.error('❌ Server başlamadı:', err)
  process.exit(1)
})
