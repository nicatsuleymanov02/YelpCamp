export const statusLabels = {
  pending: 'Gözləmədə',
  confirmed: 'Təsdiqləndi',
  cancelled: 'Ləğv edildi',
}

export const kindLabels = {
  tour: 'Tur',
  hotel: 'Otel',
}

export function bookingTitle(b) {
  return b.title || b.tourTitle || b.hotel?.name || b.tour?.title || 'Rezervasiya'
}

export function bookingDates(b) {
  if (b.kind === 'hotel') {
    const inDate = b.checkIn ? new Date(b.checkIn).toLocaleDateString('az-AZ') : '—'
    const outDate = b.checkOut ? new Date(b.checkOut).toLocaleDateString('az-AZ') : '—'
    return `${inDate} → ${outDate}`
  }
  return b.date ? new Date(b.date).toLocaleDateString('az-AZ') : '—'
}

export function bookingMeta(b) {
  if (b.kind === 'hotel') {
    return `${b.nights || 0} gecə · ${b.rooms || 1} otaq · ${b.guests} qonaq`
  }
  return `${b.guests} nəfər`
}

export function paymentLabel(b) {
  if (b.paymentStatus === 'paid') {
    return `${b.cardBrand || 'Kart'} •••• ${b.cardLast4 || '****'} · Ödənilib`
  }
  return 'Ödənilməyib'
}

export function bookingCreated(b) {
  return b.createdAt ? new Date(b.createdAt).toLocaleDateString('az-AZ') : '—'
}
