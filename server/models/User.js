import mongoose from 'mongoose'
import bcrypt from 'bcryptjs'

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      required: [true, 'Ad və soyad lazımdır.'],
      trim: true,
      minlength: [2, 'Ad ən azı 2 simvol olmalıdır.'],
      maxlength: [80, 'Ad çox uzundur.'],
    },
    email: {
      type: String,
      required: [true, 'E-poçt lazımdır.'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, 'E-poçt düzgün deyil.'],
    },
    phone: {
      type: String,
      required: [true, 'Telefon nömrəsi lazımdır.'],
      trim: true,
      match: [/^\+?[0-9\s()-]{7,20}$/, 'Telefon nömrəsi düzgün deyil.'],
    },
    password: {
      type: String,
      required: [true, 'Şifrə lazımdır.'],
      minlength: [6, 'Şifrə ən azı 6 simvol olmalıdır.'],
      select: false,
    },
    role: {
      type: String,
      enum: ['customer', 'admin'],
      default: 'customer',
    },
  },
  { timestamps: true }
)

// Şifrə bazaya heç vaxt açıq halda yazılmır.
userSchema.pre('save', async function hashPassword(next) {
  if (!this.isModified('password')) return next()
  const salt = await bcrypt.genSalt(12)
  this.password = await bcrypt.hash(this.password, salt)
  next()
})

userSchema.methods.matchPassword = function matchPassword(candidate) {
  return bcrypt.compare(candidate, this.password)
}

userSchema.methods.toSafeJSON = function toSafeJSON() {
  return {
    id: this._id.toString(),
    name: this.fullName,
    fullName: this.fullName,
    email: this.email,
    phone: this.phone,
    role: this.role,
    createdAt: this.createdAt,
  }
}

export default mongoose.model('User', userSchema)
