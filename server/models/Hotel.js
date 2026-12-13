import mongoose from 'mongoose'

const hotelSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: [true, 'Otel adı lazımdır.'], trim: true },
    citySlug: { type: String, required: true, index: true },
    city: { type: String, required: true, trim: true },
    stars: { type: Number, default: 3, min: 1, max: 5 },
    price: { type: Number, required: [true, 'Qiymət lazımdır.'], min: [0, 'Qiymət mənfi ola bilməz.'] },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    image: { type: String, required: true },
    tags: { type: [String], default: [] },
    summary: { type: String, required: true },
    // Boş olsa, qiymət baza qiymətdən hesablanır (server/utils/pricing.js).
    roomTypes: {
      type: [{ name: { type: String, required: true }, price: { type: Number, required: true } }],
      default: [],
    },
  },
  { timestamps: true }
)

export default mongoose.model('Hotel', hotelSchema)
