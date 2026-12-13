import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { api } from '../lib/api'
import { hotelRoomTypes, nightsBetween, roomPrice } from '../lib/pricing'
import { cardBrand, digitsOnly, formatCardNumber, formatExpiry, validateCard } from '../../shared/card.js'

// Yerli tarix (UTC deyil): gecə yarısından sonra səhv gün seçilməsin.
const iso = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
const todayISO = () => iso(new Date())
const addDays = (dateStr, days) => {
  const d = new Date(`${dateStr}T12:00:00`)
  d.setDate(d.getDate() + days)
  return iso(d)
}

function LoginNote() {
  return (
    <div className="form-card">
      <h3 style={{ marginBottom: 8 }}>Hesaba daxil olun</h3>
      <p className="muted" style={{ marginBottom: 14, fontSize: '0.92rem' }}>
        Rezervasiyanı tamamlamaq üçün hesabınıza daxil olun və ya yeni hesab yaradın.
      </p>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
        <Link to="/giris" className="btn btn--primary">
          Giriş
        </Link>
        <Link to="/qeydiyyat" className="btn btn--outline">
          Qeydiyyat
        </Link>
      </div>
    </div>
  )
}

function Success({ item, onReset, kind }) {
  const paid = item.paymentStatus === 'paid'
  return (
    <div className="form-card">
      <h3 style={{ marginBottom: 8 }}>{paid ? 'Ödəniş uğurludur' : 'Sifariş qeydə alındı'}</h3>
      <p className="muted" style={{ marginBottom: 14, fontSize: '0.92rem' }}>
        {item.title} —{' '}
        {kind === 'tour'
          ? new Date(item.date).toLocaleDateString('az-AZ')
          : `${new Date(item.checkIn).toLocaleDateString('az-AZ')} → ${new Date(
              item.checkOut
            ).toLocaleDateString('az-AZ')}`}
      </p>
      <div className="info-grid">
        <div className="info-item">
          <span>Status</span>
          <strong>Gözləmədə</strong>
        </div>
        <div className="info-item">
          <span>Cəm</span>
          <strong>{item.totalPrice} ₼</strong>
        </div>
        <div className="info-item">
          <span>Ödəniş</span>
          <strong>{paid ? `${item.cardBrand || 'Kart'} •••• ${item.cardLast4}` : 'Ödənilməyib'}</strong>
        </div>
      </div>
      <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap', marginTop: 16 }}>
        <Link to="/hesab?tab=bookings" className="btn btn--primary">
          Sifarişlərim
        </Link>
        <button type="button" className="btn btn--outline" onClick={onReset}>
          Yenisini et
        </button>
      </div>
    </div>
  )
}

/* ---------- Kart ödənişi ---------- */
function PaymentFields({ card, setCard }) {
  const brand = cardBrand(card.number)

  function change(key) {
    return (e) => {
      const raw = e.target.value
      if (key === 'number') return setCard({ ...card, number: formatCardNumber(raw) })
      if (key === 'expiry') return setCard({ ...card, expiry: formatExpiry(raw) })
      if (key === 'cvv') return setCard({ ...card, cvv: digitsOnly(raw).slice(0, 4) })
      return setCard({ ...card, [key]: raw })
    }
  }

  return (
    <div className="pay-box">
      <div className="pay-head">
        <span className="pay-icon" aria-hidden="true">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
            <rect x="2" y="5" width="20" height="14" rx="3" />
            <path d="M2 10h20" />
          </svg>
        </span>
        <div>
          <strong>Kartla ödəniş</strong>
          <p className="muted">
            Kart məlumatı saytda saxlanmır. Yalnız marka və son 4 rəqəm qeyd olunur.
          </p>
        </div>
        {brand && <span className="pay-brand">{brand}</span>}
      </div>

      <div className="form-grid">
        <div className="field full">
          <label htmlFor="pay-holder">Kart sahibi</label>
          <input
            id="pay-holder"
            className="input"
            autoComplete="cc-name"
            placeholder="AD SOYAD"
            value={card.holder}
            onChange={change('holder')}
          />
        </div>
        <div className="field full">
          <label htmlFor="pay-number">Kart nömrəsi</label>
          <input
            id="pay-number"
            className="input"
            inputMode="numeric"
            autoComplete="cc-number"
            placeholder="0000 0000 0000 0000"
            maxLength={23}
            value={card.number}
            onChange={change('number')}
          />
        </div>
        <div className="field">
          <label htmlFor="pay-expiry">Son tarix</label>
          <input
            id="pay-expiry"
            className="input"
            inputMode="numeric"
            autoComplete="cc-exp"
            placeholder="AA/İİ"
            maxLength={5}
            value={card.expiry}
            onChange={change('expiry')}
          />
        </div>
        <div className="field">
          <label htmlFor="pay-cvv">CVV</label>
          <input
            id="pay-cvv"
            className="input"
            inputMode="numeric"
            autoComplete="cc-csc"
            type="password"
            placeholder="123"
            maxLength={4}
            value={card.cvv}
            onChange={change('cvv')}
          />
        </div>
      </div>

      <p className="pay-note">
        Demo ödənişdir, real pul çıxmır. Test kartı: 4242 4242 4242 4242 · 12/30 · 123
      </p>
    </div>
  )
}

// Kart forması: hər iki formada eyni başlanğıc və eyni göndərmə qaydası.
function useCardForm(user) {
  const [card, setCard] = useState({ holder: '', number: '', expiry: '', cvv: '' })

  useEffect(() => {
    if (!user?.fullName) return
    setCard((c) => (c.holder ? c : { ...c, holder: user.fullName }))
  }, [user])

  return { card, setCard, payload: { ...card, number: digitsOnly(card.number) } }
}

/* ---------- Tur rezervasiyası ---------- */
export function TourBookingForm({ initialSlug = '', onCreated, compact = false }) {
  const { user, ready } = useAuth()
  const { tours } = useData()

  const [slug, setSlug] = useState(initialSlug || '')
  const [form, setForm] = useState({
    date: todayISO(),
    guests: 2,
    contactPhone: user?.phone || '',
    notes: '',
  })
  const { card, setCard, payload: cardPayload } = useCardForm(user)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!slug && tours.length) setSlug(tours[0].slug)
  }, [tours, slug])

  useEffect(() => {
    if (!user?.phone) return
    setForm((f) => (f.contactPhone ? f : { ...f, contactPhone: user.phone }))
  }, [user])

  const tour = tours.find((t) => t.slug === slug) || null
  const total = useMemo(() => (tour ? tour.price * Number(form.guests || 0) : 0), [tour, form.guests])

  function update(key) {
    return (e) => setForm({ ...form, [key]: e.target.value })
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!tour) return setError('Tur seçilməyib.')
    const cardError = validateCard(card)
    if (cardError) return setError(cardError)
    setBusy(true)
    try {
      const { item } = await api.bookings.createTour({
        tourSlug: tour.slug,
        date: new Date(`${form.date}T09:00:00`).toISOString(),
        guests: Number(form.guests),
        contactPhone: form.contactPhone,
        notes: form.notes,
        card: cardPayload,
      })
      setCreated(item)
      onCreated?.(item)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (!ready) return <div className="empty">Yüklənir…</div>
  if (!user) return <LoginNote />
  if (created) return <Success item={created} kind="tour" onReset={() => setCreated(null)} />

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      {!compact && <h3 style={{ marginBottom: 16 }}>Tur rezervasiyası</h3>}
      <div className="form-grid">
        <div className="field full">
          <label htmlFor="tb-tour">Tur</label>
          <select id="tb-tour" className="select" value={slug} onChange={(e) => setSlug(e.target.value)}>
            {tours.map((t) => (
              <option key={t.slug} value={t.slug}>
                {t.title} — {t.price} ₼
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="tb-date">Tarix</label>
          <input id="tb-date" type="date" className="input" min={todayISO()} value={form.date} onChange={update('date')} />
        </div>
        <div className="field">
          <label htmlFor="tb-guests">İştirakçı sayı</label>
          <select id="tb-guests" className="select" value={form.guests} onChange={update('guests')}>
            {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} nəfər
              </option>
            ))}
          </select>
        </div>
        <div className="field full">
          <label htmlFor="tb-phone">Əlaqə nömrəsi</label>
          <input id="tb-phone" className="input" required value={form.contactPhone} onChange={update('contactPhone')} placeholder="+994 50 000 00 00" />
        </div>
        <div className="field full">
          <label htmlFor="tb-notes">Qeyd (istəyə bağlı)</label>
          <textarea id="tb-notes" className="textarea" value={form.notes} onChange={update('notes')} placeholder="Xüsusi istəkləriniz…" />
        </div>
      </div>

      <PaymentFields card={card} setCard={setCard} />

      {error && <div className="form-error">{error}</div>}

      <div className="total-row">
        <span>
          {tour ? `${tour.price} ₼ × ${form.guests} nəfər` : 'Tur seçin'}
        </span>
        <strong>{total} ₼</strong>
      </div>

      <button className="btn btn--primary btn--block" type="submit" disabled={busy}>
        {busy ? 'Ödəniş edilir…' : `Ödəniş et və təsdiqlə — ${total} ₼`}
      </button>
    </form>
  )
}

/* ---------- Otel rezervasiyası ---------- */
export function HotelBookingForm({ initialSlug = '', onCreated, compact = false }) {
  const { user, ready } = useAuth()
  const { hotels } = useData()

  const [slug, setSlug] = useState(initialSlug || '')
  const [form, setForm] = useState({
    checkIn: todayISO(),
    checkOut: addDays(todayISO(), 2),
    guests: 2,
    rooms: 1,
    roomType: 'Standart',
    contactPhone: user?.phone || '',
    notes: '',
  })
  const { card, setCard, payload: cardPayload } = useCardForm(user)
  const [error, setError] = useState('')
  const [created, setCreated] = useState(null)
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!slug && hotels.length) setSlug(hotels[0].slug)
  }, [hotels, slug])

  useEffect(() => {
    if (!user?.phone) return
    setForm((f) => (f.contactPhone ? f : { ...f, contactPhone: user.phone }))
  }, [user])

  const hotel = hotels.find((h) => h.slug === slug) || null
  const roomTypes = hotel ? hotelRoomTypes(hotel) : []
  const nights = nightsBetween(form.checkIn, form.checkOut)
  const perNight = hotel ? roomPrice(hotel, form.roomType) : 0
  const total = perNight * nights * Number(form.rooms || 1)

  useEffect(() => {
    if (!roomTypes.length) return
    if (!roomTypes.some((r) => r.name === form.roomType)) {
      setForm((f) => ({ ...f, roomType: roomTypes[0].name }))
    }
  }, [slug]) // eslint-disable-line react-hooks/exhaustive-deps

  function update(key) {
    return (e) => {
      const value = e.target.value
      if (key === 'checkIn') {
        const nextCheckOut = value >= form.checkOut ? addDays(value, 1) : form.checkOut
        return setForm({ ...form, checkIn: value, checkOut: nextCheckOut })
      }
      setForm({ ...form, [key]: value })
    }
  }

  async function submit(e) {
    e.preventDefault()
    setError('')
    if (!hotel) return setError('Otel seçilməyib.')
    if (nights < 1) return setError('Çıxış tarixi girişdən sonra olmalıdır.')
    const cardError = validateCard(card)
    if (cardError) return setError(cardError)
    setBusy(true)
    try {
      const { item } = await api.bookings.createHotel({
        hotelSlug: hotel.slug,
        checkIn: new Date(`${form.checkIn}T14:00:00`).toISOString(),
        checkOut: new Date(`${form.checkOut}T12:00:00`).toISOString(),
        guests: Number(form.guests),
        rooms: Number(form.rooms),
        roomType: form.roomType,
        contactPhone: form.contactPhone,
        notes: form.notes,
        card: cardPayload,
      })
      setCreated(item)
      onCreated?.(item)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (!ready) return <div className="empty">Yüklənir…</div>
  if (!user) return <LoginNote />
  if (created) return <Success item={created} kind="hotel" onReset={() => setCreated(null)} />

  return (
    <form className="form-card" onSubmit={submit} noValidate>
      {!compact && <h3 style={{ marginBottom: 16 }}>Otel rezervasiyası</h3>}
      <div className="form-grid">
        <div className="field full">
          <label htmlFor="hb-hotel">Otel</label>
          <select id="hb-hotel" className="select" value={slug} onChange={(e) => setSlug(e.target.value)}>
            {hotels.map((h) => (
              <option key={h.slug} value={h.slug}>
                {h.name} — {h.city} ({h.price} ₼/gecə)
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="hb-in">Giriş tarixi</label>
          <input id="hb-in" type="date" className="input" min={todayISO()} value={form.checkIn} onChange={update('checkIn')} />
        </div>
        <div className="field">
          <label htmlFor="hb-out">Çıxış tarixi</label>
          <input id="hb-out" type="date" className="input" min={addDays(form.checkIn, 1)} value={form.checkOut} onChange={update('checkOut')} />
        </div>
        <div className="field">
          <label htmlFor="hb-guests">Qonaq sayı</label>
          <select id="hb-guests" className="select" value={form.guests} onChange={update('guests')}>
            {Array.from({ length: 20 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} qonaq
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="hb-rooms">Otaq sayı</label>
          <select id="hb-rooms" className="select" value={form.rooms} onChange={update('rooms')}>
            {Array.from({ length: 5 }, (_, i) => i + 1).map((n) => (
              <option key={n} value={n}>
                {n} otaq
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="hb-room-type">Otaq növü</label>
          <select id="hb-room-type" className="select" value={form.roomType} onChange={update('roomType')}>
            {roomTypes.map((r) => (
              <option key={r.name} value={r.name}>
                {r.name} — {r.price} ₼/gecə
              </option>
            ))}
          </select>
        </div>
        <div className="field">
          <label htmlFor="hb-phone">Əlaqə nömrəsi</label>
          <input id="hb-phone" className="input" required value={form.contactPhone} onChange={update('contactPhone')} placeholder="+994 50 000 00 00" />
        </div>
        <div className="field full">
          <label htmlFor="hb-notes">Qeyd (istəyə bağlı)</label>
          <textarea id="hb-notes" className="textarea" value={form.notes} onChange={update('notes')} />
        </div>
      </div>

      <PaymentFields card={card} setCard={setCard} />

      {error && <div className="form-error">{error}</div>}

      <div className="total-row">
        <span>
          {nights} gecə × {form.rooms} otaq · {perNight} ₼/gecə
        </span>
        <strong>{total} ₼</strong>
      </div>

      <button className="btn btn--primary btn--block" type="submit" disabled={busy}>
        {busy ? 'Ödəniş edilir…' : `Ödəniş et və təsdiqlə — ${total} ₼`}
      </button>
    </form>
  )
}
