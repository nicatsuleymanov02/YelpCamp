import mongoose from 'mongoose'

const tourSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    title: { type: String, required: [true, 'Tur adı lazımdır.'], trim: true },
    citySlug: { type: String, required: true, index: true },
    city: { type: String, required: true, trim: true },
    type: {
      type: String,
      enum: {
        values: ['gunluk', 'heftesonu', 'coxgunluk'],
        message: 'Tur növü: gunluk, heftesonu və ya coxgunluk olmalıdır.',
      },
      required: true,
    },
    duration: { type: String, required: true },
    price: { type: Number, required: [true, 'Qiymət lazımdır.'], min: [0, 'Qiymət mənfi ola bilməz.'] },
    groupSize: { type: String, default: '' },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    image: { type: String, required: true },
    summary: { type: String, required: true },
    includes: { type: [String], default: [] },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
)

export default mongoose.model('Tour', tourSchema)
