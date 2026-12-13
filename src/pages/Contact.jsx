import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import {
  Facebook,
  Instagram,
  Mail,
  MapPin,
  Phone,
  Youtube,
} from '../components/Icons.jsx'

export default function Contact() {
  const { getTour, getHotel, getDestination } = useData()
  const [params] = useSearchParams()
  const [form, setForm] = useState({ name: '', email: '', phone: '', message: '' })
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)

  useEffect(() => {
    const tourSlug = params.get('tur')
    const hotelSlug = params.get('otel')
    const placeSlug = params.get('mekan')
    let preset = ''

    if (tourSlug) {
      const tour = getTour(tourSlug)
      if (tour) preset = `"${tour.title}" turu haqqında məlumat istəyirəm.`
    } else if (hotelSlug) {
      const hotel = getHotel(hotelSlug)
      if (hotel) preset = `"${hotel.name}" otelində rezervasiya etmək istəyirəm.`
    } else if (placeSlug) {
      const place = getDestination(placeSlug)
      if (place) preset = `${place.name} üçün fərdi səyahət planı istəyirəm.`
    }

    if (preset) setForm((f) => ({ ...f, message: preset }))
  }, [params, getTour, getHotel, getDestination])

  function update(key) {
    return (e) => setForm({ ...form, [key]: e.target.value })
  }

  function submit(e) {
    e.preventDefault()
    setError('')
    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError('Ad, e-poçt və mesaj xanalarını doldurun.')
      return
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email)) {
      setError('Düzgün e-poçt ünvanı yazın.')
      return
    }
    // Backend hazır olduqda: await sendContact(form) — src/lib/api.js
    setSent(true)
    setForm({ name: '', email: '', phone: '', message: '' })
  }

  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span> <span>Əlaqə</span>
          </div>
          <h1>Əlaqə</h1>
          <p>Sual, rezervasiya və ya fərdi marşrut üçün yazın. Gün ərzində cavab veririk.</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="contact-grid">
            <form className="form-card" onSubmit={submit} noValidate>
              <h2 style={{ fontSize: '1.5rem', marginBottom: 6 }}>Bizə yazın</h2>
              <p style={{ color: 'var(--muted)', fontSize: '0.9rem', marginBottom: 22 }}>
                Formu doldurun, komandamız sizinlə əlaqə saxlayacaq.
              </p>

              <div className="form-grid">
                <div className="field">
                  <label htmlFor="c-name">Ad, soyad</label>
                  <input
                    id="c-name"
                    className="input"
                    value={form.name}
                    onChange={update('name')}
                    placeholder="Aydın Məmmədov"
                  />
                </div>
                <div className="field">
                  <label htmlFor="c-email">E-poçt</label>
                  <input
                    id="c-email"
                    type="email"
                    className="input"
                    value={form.email}
                    onChange={update('email')}
                    placeholder="aydin@mail.com"
                  />
                </div>
                <div className="field full">
                  <label htmlFor="c-phone">Telefon (istəyə bağlı)</label>
                  <input
                    id="c-phone"
                    className="input"
                    value={form.phone}
                    onChange={update('phone')}
                    placeholder="+994 50 000 00 00"
                  />
                </div>
                <div className="field full">
                  <label htmlFor="c-message">Mesaj</label>
                  <textarea
                    id="c-message"
                    className="textarea"
                    value={form.message}
                    onChange={update('message')}
                    placeholder="Səyahət planınız haqqında qısa məlumat yazın…"
                  />
                </div>
              </div>

              {error && <div className="form-error">{error}</div>}
              {sent && (
                <div className="form-success">
                  Təşəkkürlər! Mesajınız qeydə alındı. Komandamız tezliklə əlaqə saxlayacaq.
                </div>
              )}

              <button type="submit" className="btn btn--primary btn--block" style={{ marginTop: 16 }}>
                Mesaj göndər
              </button>
              <p className="form-note">
                Frontend demo: mesaj hazırda serverə göndərilmir. Backend qoşulduqda bu forma
                işləyəcək.
              </p>
            </form>

            <div className="contact-side">
              <div className="contact-item">
                <div className="feature-icon">
                  <Phone width={18} height={18} />
                </div>
                <div>
                  <h4>Telefon</h4>
                  <p>
                    <a href="tel:+994125550000">+994 12 555 00 00</a>
                  </p>
                </div>
              </div>
              <div className="contact-item">
                <div className="feature-icon">
                  <Mail width={18} height={18} />
                </div>
                <div>
                  <h4>E-poçt</h4>
                  <p>
                    <a href="mailto:salam@yelpkamp.az">salam@yelpkamp.az</a>
                  </p>
                </div>
              </div>
              <div className="contact-item">
                <div className="feature-icon">
                  <MapPin width={18} height={18} />
                </div>
                <div>
                  <h4>Ofis</h4>
                  <p>Bakı, Nizami küçəsi 42</p>
                  <p style={{ color: 'var(--muted)', fontWeight: 500, fontSize: '0.86rem' }}>
                    Bazar ertəsi – Şənbə, 09:00–19:00
                  </p>
                </div>
              </div>

              <div className="side-card">
                <h3>Sosial şəbəkələr</h3>
                <p className="muted">Yeni marşrutlar və endirimlər üçün bizi izləyin.</p>
                <div className="socials">
                  <a className="social-btn" href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                    <Instagram />
                  </a>
                  <a className="social-btn" href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                    <Facebook />
                  </a>
                  <a className="social-btn" href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                    <Youtube />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
