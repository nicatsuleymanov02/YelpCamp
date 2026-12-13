import mongoose from 'mongoose'

// Sevimlilər: istifadəçi məkan və ya otel saxlayır. Başlıq və şəkil snapshot kimi saxlanılır.
const favoriteSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { type: String, enum: ['destination', 'hotel'], required: true },
    target: { type: mongoose.Schema.Types.ObjectId, required: true },
    slug: { type: String, required: true, trim: true },
    title: { type: String, required: true, trim: true },
    image: { type: String, default: '' },
    subtitle: { type: String, default: '' },
    price: { type: Number, default: null },
  },
  { timestamps: true }
)

favoriteSchema.index({ user: 1, kind: 1, slug: 1 }, { unique: true })

export default mongoose.model('Favorite', favoriteSchema)
