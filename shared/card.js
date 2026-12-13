// Kart məlumatı: formatlama və yoxlama. Həm sayt, həm server bu faylı işlədir.
// Tam kart nömrəsi və CVV heç yerdə saxlanmır — yalnız marka və son 4 rəqəm.

export function digitsOnly(value) {
  return String(value || '').replace(/\D/g, '')
}

export function formatCardNumber(value) {
  return digitsOnly(value)
    .slice(0, 19)
    .replace(/(\d{4})(?=\d)/g, '$1 ')
}

export function formatExpiry(value) {
  const digits = digitsOnly(value).slice(0, 4)
  return digits.length > 2 ? `${digits.slice(0, 2)}/${digits.slice(2)}` : digits
}

export function cardBrand(value) {
  const number = digitsOnly(value)
  if (/^4/.test(number)) return 'Visa'
  if (/^(5[1-5]|2[2-7])/.test(number)) return 'Mastercard'
  if (/^3[47]/.test(number)) return 'Amex'
  return ''
}

// Luhn alqoritmi: kart nömrəsinin son rəqəmi yoxlama rəqəmidir.
function luhnValid(number) {
  let sum = 0
  let double = false
  for (let i = number.length - 1; i >= 0; i -= 1) {
    let digit = Number(number[i])
    if (double) {
      digit *= 2
      if (digit > 9) digit -= 9
    }
    sum += digit
    double = !double
  }
  return sum % 10 === 0
}

// Boş sətir qaytarır: kart düzgündür. Əks halda xəta mətni qaytarır.
export function validateCard(card) {
  const number = digitsOnly(card?.number)
  if (number.length < 13 || number.length > 19) return 'Kart nömrəsi 13–19 rəqəm olmalıdır.'
  if (!luhnValid(number)) return 'Kart nömrəsi düzgün deyil. Rəqəmləri yoxlayın.'
  if (String(card?.holder || '').trim().length < 3) return 'Kart sahibinin adını yazın.'

  const digits = digitsOnly(card?.expiry)
  if (!/^\d{4}$/.test(digits)) return 'Son istifadə tarixi AA/İİ formatında olmalıdır.'
  const month = Number(digits.slice(0, 2))
  const year = 2000 + Number(digits.slice(2))
  if (month < 1 || month > 12) return 'Son istifadə ayı düzgün deyil.'
  // Kart son istifadə ayının son gününə qədər keçərlidir.
  if (new Date(year, month, 1) <= new Date()) return 'Kartın istifadə müddəti bitib.'

  if (!/^\d{3,4}$/.test(digitsOnly(card?.cvv))) return 'CVV 3 və ya 4 rəqəm olmalıdır.'
  return ''
}
