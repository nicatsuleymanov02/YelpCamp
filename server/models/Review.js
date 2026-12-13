import mongoose from 'mongoose'

const reviewSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    destination: { type: mongoose.Schema.Types.ObjectId, ref: 'Destination', default: null, index: true },
    tour: { type: mongoose.Schema.Types.ObjectId, ref: 'Tour', default: null, index: true },
    rating: { type: Number, required: true, min: 1, max: 5 },
    comment: { type: String, required: [true, 'Rəy mətni lazımdır.'], trim: true, maxlength: 800 },
  },
  { timestamps: true }
)

reviewSchema.index({ user: 1, destination: 1, tour: 1 }, { unique: true, sparse: true })

export default mongoose.model('Review', reviewSchema)
