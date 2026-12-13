// Otel otaq növləri və qiymət hesabı. Frontend eyni qaydanı src/lib/pricing.js-də təkrarlayır.

export const DEFAULT_ROOM_TYPES = [
  { name: 'Standart', multiplier: 1 },
  { name: 'Deluxe', multiplier: 1.35 },
  { name: 'Lüks', multiplier: 1.8 },
]

// Otelin öz otaq növləri varsa onlar, yoxsa baza qiymətdən hesablanan növlər qaytarılır.
export function hotelRoomTypes(hotel) {
  const basePrice = Number(hotel?.price) || 0
  if (Array.isArray(hotel?.roomTypes) && hotel.roomTypes.length) {
    return hotel.roomTypes.map((r) => ({
      name: r.name,
      price: Number(r.price) || basePrice,
    }))
  }
  return DEFAULT_ROOM_TYPES.map((r) => ({
    name: r.name,
    price: Math.round(basePrice * r.multiplier),
  }))
}

export function roomPrice(hotel, roomName) {
  const rooms = hotelRoomTypes(hotel)
  const wanted = String(roomName || '').trim().toLowerCase()
  const found = rooms.find((r) => r.name.toLowerCase() === wanted)
  return found ? found.price : rooms[0].price
}

export function nightsBetween(checkIn, checkOut) {
  const start = new Date(checkIn)
  const end = new Date(checkOut)
  const diff = Math.round((end.getTime() - start.getTime()) / 86400000)
  return diff > 0 ? diff : 0
}
