import mongoose from 'mongoose'

const destinationSchema = new mongoose.Schema(
  {
    slug: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    name: { type: String, required: [true, 'Ad lazımdır.'], trim: true },
    region: { type: String, required: [true, 'Bölgə lazımdır.'], trim: true, index: true },
    tagline: { type: String, default: '', trim: true },
    short: { type: String, required: [true, 'Qısa təsvir lazımdır.'], trim: true },
    description: { type: [String], default: [] },
    image: { type: String, required: [true, 'Şəkil lazımdır.'] },
    gallery: { type: [String], default: [] },
    rating: { type: Number, default: 4.5, min: 0, max: 5 },
    reviews: { type: Number, default: 0, min: 0 },
    // Demo məlumatdakı başlanğıc reytinq — istifadəçi rəyləri ilə birlikdə hesablanır.
    seedRating: { type: Number, default: 0, min: 0, max: 5 },
    seedReviews: { type: Number, default: 0, min: 0 },
    bestSeason: { type: String, default: '' },
    travelTime: { type: String, default: '' },
    bestFor: { type: [String], default: [] },
    highlights: { type: [String], default: [] },
    coordinates: {
      lat: { type: Number, required: true },
      lng: { type: Number, required: true },
    },
  },
  { timestamps: true, toJSON: { virtuals: true }, toObject: { virtuals: true } }
)

export default mongoose.model('Destination', destinationSchema)
