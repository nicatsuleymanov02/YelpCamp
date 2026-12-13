// Otel qiyməti. Eyni qayda server/utils/pricing.js-də də var — ikisi uyğun olmalıdır.

export const DEFAULT_ROOM_TYPES = [
  { name: 'Standart', multiplier: 1 },
  { name: 'Deluxe', multiplier: 1.35 },
  { name: 'Lüks', multiplier: 1.8 },
]

export function hotelRoomTypes(hotel) {
  const basePrice = Number(hotel?.price) || 0
  if (Array.isArray(hotel?.roomTypes) && hotel.roomTypes.length) {
    return hotel.roomTypes.map((r) => ({ name: r.name, price: Number(r.price) || basePrice }))
  }
  return DEFAULT_ROOM_TYPES.map((r) => ({
    name: r.name,
    price: Math.round(basePrice * r.multiplier),
  }))
}

export function roomPrice(hotel, roomName) {
  const rooms = hotelRoomTypes(hotel)
  const found = rooms.find((r) => r.name.toLowerCase() === String(roomName || '').toLowerCase())
  return found ? found.price : rooms[0].price
}

export function nightsBetween(checkIn, checkOut) {
  if (!checkIn || !checkOut) return 0
  const diff = Math.round((new Date(checkOut) - new Date(checkIn)) / 86400000)
  return diff > 0 ? diff : 0
}
