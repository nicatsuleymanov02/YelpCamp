import mongoose from 'mongoose'

// Bir sifariş ya tur, ya otel rezervasiyasıdır. `kind` bunu ayırır.
const bookingSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    kind: { type: String, enum: ['tour', 'hotel'], default: 'tour', index: true },
    title: { type: String, default: '' },
    tour: { type: mongoose.Schema.Types.ObjectId, ref: 'Tour', default: null },
    hotel: { type: mongoose.Schema.Types.ObjectId, ref: 'Hotel', default: null },
    // Köhnə sifarişlər üçün saxlanılır.
    tourTitle: { type: String, default: '' },
    date: { type: Date, default: null },
    checkIn: { type: Date, default: null },
    checkOut: { type: Date, default: null },
    nights: { type: Number, default: 0, min: 0 },
    roomType: { type: String, default: '' },
    rooms: { type: Number, default: 1, min: 1, max: 10 },
    guests: { type: Number, required: true, min: [1, 'Ən azı 1 nəfər olmalıdır.'], max: 20 },
    totalPrice: { type: Number, required: true, min: 0 },
    contactPhone: { type: String, required: [true, 'Əlaqə nömrəsi lazımdır.'], trim: true },
    notes: { type: String, default: '', maxlength: 500 },
    // Ödəniş: tam kart nömrəsi və CVV saxlanmır.
    paymentStatus: { type: String, enum: ['unpaid', 'paid'], default: 'unpaid', index: true },
    cardBrand: { type: String, default: '' },
    cardLast4: { type: String, default: '' },
    paidAt: { type: Date, default: null },
    status: {
      type: String,
      enum: ['pending', 'confirmed', 'cancelled'],
      default: 'pending',
      index: true,
    },
  },
  { timestamps: true }
)

bookingSchema.pre('save', function fillTitle(next) {
  if (!this.title) this.title = this.tourTitle || 'Rezervasiya'
  next()
})

export default mongoose.model('Booking', bookingSchema)
