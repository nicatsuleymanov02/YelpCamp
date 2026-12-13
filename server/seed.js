import Destination from './models/Destination.js'
import Tour from './models/Tour.js'
import Hotel from './models/Hotel.js'
import User from './models/User.js'

import { destinations } from '../src/data/destinations.js'
import { tours } from '../src/data/tours.js'
import { hotels } from '../src/data/hotels.js'

const ADMIN = {
  fullName: 'YelpCamp Admin',
  email: 'admin@yelpkamp.az',
  phone: '+994125550000',
  password: 'Admin123!',
  role: 'admin',
}

const CUSTOMER = {
  fullName: 'Aydın Məmmədov',
  email: 'musteri@yelpkamp.az',
  phone: '+994501234567',
  password: 'Musteri123!',
  role: 'customer',
}

async function upsertMany(Model, docs, key = 'slug') {
  let created = 0
  for (const doc of docs) {
    const exists = await Model.findOne({ [key]: doc[key] })
    if (exists) continue
    await Model.create(
      Model.modelName === 'Destination'
        ? { ...doc, seedRating: doc.rating, seedReviews: doc.reviews }
        : doc
    )
    created += 1
  }
  return created
}

// Mövcud məkanlara başlanğıc reytinqi bir dəfə yazır (rəy hesabı üçün).
async function backfillSeedRatings() {
  await Destination.updateMany({ seedRating: { $exists: false } }, [
    { $set: { seedRating: '$rating', seedReviews: '$reviews' } },
  ])
}

export async function seedDatabase() {
  await backfillSeedRatings()
  const d = await upsertMany(Destination, destinations)
  const t = await upsertMany(Tour, tours)
  const h = await upsertMany(Hotel, hotels)

  if (!(await User.findOne({ email: ADMIN.email }))) await User.create(ADMIN)
  if (!(await User.findOne({ email: CUSTOMER.email }))) await User.create(CUSTOMER)

  console.log(`🌱 Demo məlumat: ${d} məkan, ${t} tur, ${h} otel əlavə olundu.`)
  return { d, t, h }
}

export async function seedIfEmpty() {
  await backfillSeedRatings()
  const count = await Destination.countDocuments()
  if (count > 0) return
  console.log('📦 Baza boşdur. Demo məlumatlar yüklənir…')
  await seedDatabase()
  console.log('👤 Admin: admin@yelpkamp.az / Admin123!')
  console.log('👤 Müştəri: musteri@yelpkamp.az / Musteri123!')
}

// `bun seed.js` ilə əl ilə işə salınanda
if (import.meta.main) {
  const { connectDB } = await import('./config/db.js')
  const mongoose = (await import('mongoose')).default
  await connectDB()
  await seedDatabase()
  await mongoose.disconnect()
  process.exit(0)
}
