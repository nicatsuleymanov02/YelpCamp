import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { api } from '../lib/api'
import {
  bookingCreated,
  bookingDates,
  bookingTitle,
  kindLabels,
  statusLabels,
} from '../lib/bookings.js'

const slugify = (text) =>
  String(text)
    .toLowerCase()
    .replace(/ə/g, 'e')
    .replace(/ı/g, 'i')
    .replace(/ö/g, 'o')
    .replace(/ü/g, 'u')
    .replace(/ç/g, 'c')
    .replace(/ş/g, 's')
    .replace(/ğ/g, 'g')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')

const emptyTour = {
  slug: '',
  title: '',
  citySlug: 'baki',
  city: 'Bakı',
  type: 'gunluk',
  duration: '1 gün',
  price: 60,
  groupSize: '12 nəfər',
  image: '/images/baki.jpg',
  summary: '',
  featured: false,
}

const emptyHotel = {
  slug: '',
  name: '',
  citySlug: 'baki',
  city: 'Bakı',
  stars: 3,
  price: 80,
  rating: 4.5,
  reviews: 0,
  image: '/images/baki.jpg',
  summary: '',
  tagsText: '',
}

const emptyDestination = {
  slug: '',
  name: '',
  region: '',
  tagline: '',
  short: '',
  image: '/images/baki.jpg',
  descriptionText: '',
  highlightsText: '',
  bestForText: '',
  bestSeason: 'Qış',
  travelTime: '',
  lat: 40.4093,
  lng: 49.8671,
}

const tabs = [
  ['bookings', 'Sifarişlər'],
  ['tours', 'Turlar'],
  ['hotels', 'Otellər'],
  ['destinations', 'Məkanlar'],
  ['users', 'Müştərilər'],
  ['reviews', 'Rəylər'],
]

export default function Admin() {
  const { user, ready, isAdmin } = useAuth()
  const { destinations, refresh } = useData()
  const navigate = useNavigate()

  const [tab, setTab] = useState('bookings')
  const [bookings, setBookings] = useState([])
  const [users, setUsers] = useState([])
  const [tours, setTours] = useState([])
  const [hotels, setHotels] = useState([])
  const [reviews, setReviews] = useState([])
  const [statusFilter, setStatusFilter] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const [tourForm, setTourForm] = useState(emptyTour)
  const [tourEdit, setTourEdit] = useState('')
  const [hotelForm, setHotelForm] = useState(emptyHotel)
  const [hotelEdit, setHotelEdit] = useState('')
  const [destForm, setDestForm] = useState(emptyDestination)
  const [destEdit, setDestEdit] = useState('')

  useEffect(() => {
    if (ready && !isAdmin) navigate(user ? '/' : '/giris', { replace: true })
  }, [ready, isAdmin, user, navigate])

  const loadAll = useCallback(async () => {
    setLoading(true)
    try {
      const [b, u, t, h, r] = await Promise.all([
        api.bookings.all(),
        api.users.list(),
        api.tours.list(),
        api.hotels.list(),
        api.reviews.listAll(),
      ])
      setBookings(b.items)
      setUsers(u.items)
      setTours(t.items)
      setHotels(h.items)
      setReviews(r.items)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    if (isAdmin) loadAll()
  }, [isAdmin, loadAll])

  async function act(fn, message) {
    try {
      await fn()
      setNotice(message)
      setError('')
      await Promise.all([loadAll(), refresh()])
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    }
  }

  /* ---------- Turlar ---------- */
  function editTour(t) {
    setTourEdit(t.slug)
    setTourForm({
      slug: t.slug,
      title: t.title,
      citySlug: t.citySlug,
      city: t.city,
      type: t.type,
      duration: t.duration,
      price: t.price,
      groupSize: t.groupSize || '',
      image: t.image,
      summary: t.summary,
      featured: Boolean(t.featured),
    })
  }

  async function submitTour(e) {
    e.preventDefault()
    const slug = tourForm.slug || `${slugify(tourForm.title)}-${Date.now().toString().slice(-4)}`
    const payload = {
      ...tourForm,
      slug,
      price: Number(tourForm.price),
      groupSize: tourForm.groupSize || '12 nəfər',
    }
    await act(
      () => (tourEdit ? api.tours.update(tourEdit, payload) : api.tours.create(payload)),
      tourEdit ? 'Tur yeniləndi.' : 'Tur əlavə olundu.'
    )
    setTourForm(emptyTour)
    setTourEdit('')
  }

  /* ---------- Otellər ---------- */
  function editHotel(h) {
    setHotelEdit(h.slug)
    setHotelForm({
      slug: h.slug,
      name: h.name,
      citySlug: h.citySlug,
      city: h.city,
      stars: h.stars,
      price: h.price,
      rating: h.rating,
      reviews: h.reviews,
      image: h.image,
      summary: h.summary,
      tagsText: (h.tags || []).join(', '),
    })
  }

  async function submitHotel(e) {
    e.preventDefault()
    const slug = hotelForm.slug || `${slugify(hotelForm.name)}-${Date.now().toString().slice(-4)}`
    const payload = {
      slug,
      name: hotelForm.name,
      citySlug: hotelForm.citySlug,
      city: hotelForm.city,
      stars: Number(hotelForm.stars),
      price: Number(hotelForm.price),
      rating: Number(hotelForm.rating),
      reviews: Number(hotelForm.reviews),
      image: hotelForm.image,
      summary: hotelForm.summary,
      tags: hotelForm.tagsText.split(',').map((t) => t.trim()).filter(Boolean),
    }
    await act(
      () => (hotelEdit ? api.hotels.update(hotelEdit, payload) : api.hotels.create(payload)),
      hotelEdit ? 'Otel yeniləndi.' : 'Otel əlavə olundu.'
    )
    setHotelForm(emptyHotel)
    setHotelEdit('')
  }

  /* ---------- Məkanlar ---------- */
  function editDestination(d) {
    setDestEdit(d.slug)
    setDestForm({
      slug: d.slug,
      name: d.name,
      region: d.region,
      tagline: d.tagline || '',
      short: d.short,
      image: d.image,
      descriptionText: (d.description || []).join('\n'),
      highlightsText: (d.highlights || []).join(', '),
      bestForText: (d.bestFor || []).join(', '),
      bestSeason: d.bestSeason || '',
      travelTime: d.travelTime || '',
      lat: d.coordinates?.lat || 40.4093,
      lng: d.coordinates?.lng || 49.8671,
    })
  }

  async function submitDestination(e) {
    e.preventDefault()
    const slug = destForm.slug || `${slugify(destForm.name)}-${Date.now().toString().slice(-4)}`
    const payload = {
      slug,
      name: destForm.name,
      region: destForm.region,
      tagline: destForm.tagline,
      short: destForm.short,
      image: destForm.image,
      description: destForm.descriptionText.split('\n').map((s) => s.trim()).filter(Boolean),
      highlights: destForm.highlightsText.split(',').map((s) => s.trim()).filter(Boolean),
      bestFor: destForm.bestForText.split(',').map((s) => s.trim()).filter(Boolean),
      bestSeason: destForm.bestSeason,
      travelTime: destForm.travelTime,
      coordinates: { lat: Number(destForm.lat), lng: Number(destForm.lng) },
    }
    await act(
      () => (destEdit ? api.destinations.update(destEdit, payload) : api.destinations.create(payload)),
      destEdit ? 'Məkan yeniləndi.' : 'Məkan əlavə olundu.'
    )
    setDestForm(emptyDestination)
    setDestEdit('')
  }

  if (!isAdmin) return null

  const shownBookings = bookings.filter((b) => !statusFilter || b.status === statusFilter)

  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span> <span>Admin</span>
          </div>
          <h1>Admin paneli</h1>
          <p>Sifarişlər, turlar, otellər, məkanlar, müştərilər və rəylər. Bütün dəyişikliklər MongoDB-yə yazılır.</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="dash">
            <aside className="dash-side">
              <div className="side-card" style={{ position: 'static' }}>
                <nav className="dash-nav">
                  {tabs.map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`dash-link ${tab === key ? 'active' : ''}`}
                      onClick={() => setTab(key)}
                    >
                      {label}
                      {key === 'bookings' && <span className="count-pill count-pill--muted">{bookings.length}</span>}
                      {key === 'users' && <span className="count-pill count-pill--muted">{users.length}</span>}
                    </button>
                  ))}
                </nav>
                <Link to="/hesab" className="btn btn--outline btn--block" style={{ marginTop: 16 }}>
                  Hesabım
                </Link>
              </div>
            </aside>

            <div className="dash-main">
              {error && <div className="form-error">{error}</div>}
              {notice && <div className="form-success">{notice}</div>}
              {loading && <div className="empty">Yüklənir…</div>}

              {!loading && tab === 'bookings' && (
                <>
                  <div className="section-head" style={{ marginBottom: 14 }}>
                    <h2 style={{ fontSize: '1.25rem' }}>Sifarişlər</h2>
                    <select className="select" value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)}>
                      <option value="">Bütün statuslar</option>
                      <option value="pending">Gözləmədə</option>
                      <option value="confirmed">Təsdiqləndi</option>
                      <option value="cancelled">Ləğv edildi</option>
                    </select>
                  </div>
                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Növ</th>
                          <th>Sifariş</th>
                          <th>Müştəri</th>
                          <th>Tarix</th>
                          <th>Cəm</th>
                          <th>Ödəniş</th>
                          <th>Status</th>
                          <th>Əməliyyat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {shownBookings.map((b) => (
                          <tr key={b._id}>
                            <td>{kindLabels[b.kind] || 'Tur'}</td>
                            <td>
                              {bookingTitle(b)}
                              <br />
                              <span className="muted" style={{ fontSize: '0.78rem' }}>
                                {bookingDates(b)} · {b.guests} nəfər
                              </span>
                            </td>
                            <td>
                              {b.user?.fullName || '—'}
                              <br />
                              <span className="muted">{b.user?.email}</span>
                            </td>
                            <td>{bookingCreated(b)}</td>
                            <td>{b.totalPrice} ₼</td>
                            <td>
                              <span className={`badge ${b.paymentStatus === 'paid' ? 'badge--paid' : 'badge--unpaid'}`}>
                                {b.paymentStatus === 'paid' ? `Kart •••• ${b.cardLast4}` : 'Ödənilməyib'}
                              </span>
                            </td>
                            <td>
                              <span className={`badge badge--${b.status}`}>{statusLabels[b.status]}</span>
                            </td>
                            <td className="table-actions">
                              <select
                                className="select select--sm"
                                value={b.status}
                                onChange={(e) => act(() => api.bookings.setStatus(b._id, e.target.value), 'Status dəyişdirildi.')}
                              >
                                <option value="pending">Gözləmədə</option>
                                <option value="confirmed">Təsdiqləndi</option>
                                <option value="cancelled">Ləğv edildi</option>
                              </select>
                              <button className="btn btn--outline btn--sm" onClick={() => act(() => api.bookings.remove(b._id), 'Sifariş silindi.')}>
                                Sil
                              </button>
                            </td>
                          </tr>
                        ))}
                        {!shownBookings.length && (
                          <tr>
                            <td colSpan={7} className="muted">
                              Sifariş yoxdur.
                            </td>
                          </tr>
                        )}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {!loading && tab === 'tours' && (
                <>
                  <form className="form-card" onSubmit={submitTour} style={{ marginBottom: 20 }}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
                      {tourEdit ? `Turu redaktə et: ${tourEdit}` : 'Yeni tur əlavə et'}
                    </h2>
                    <div className="form-grid">
                      <div className="field">
                        <label>Tur adı</label>
                        <input className="input" required value={tourForm.title} onChange={(e) => setTourForm({ ...tourForm, title: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Məkan</label>
                        <select
                          className="select"
                          value={tourForm.citySlug}
                          onChange={(e) => {
                            const d = destinations.find((x) => x.slug === e.target.value)
                            setTourForm({ ...tourForm, citySlug: e.target.value, city: d?.name || tourForm.city, image: d?.image || tourForm.image })
                          }}
                        >
                          {destinations.map((d) => (
                            <option key={d.slug} value={d.slug}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Növ</label>
                        <select className="select" value={tourForm.type} onChange={(e) => setTourForm({ ...tourForm, type: e.target.value })}>
                          <option value="gunluk">Günlük</option>
                          <option value="heftesonu">Həftəsonu</option>
                          <option value="coxgunluk">Çoxgünlük</option>
                        </select>
                      </div>
                      <div className="field">
                        <label>Müddət</label>
                        <input className="input" value={tourForm.duration} onChange={(e) => setTourForm({ ...tourForm, duration: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Qiymət (₼)</label>
                        <input type="number" min="0" className="input" value={tourForm.price} onChange={(e) => setTourForm({ ...tourForm, price: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Qrup ölçüsü</label>
                        <input className="input" value={tourForm.groupSize} onChange={(e) => setTourForm({ ...tourForm, groupSize: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Şəkil yolu</label>
                        <input className="input" value={tourForm.image} onChange={(e) => setTourForm({ ...tourForm, image: e.target.value })} />
                      </div>
                      <div className="field full">
                        <label>Qısa təsvir</label>
                        <input className="input" required value={tourForm.summary} onChange={(e) => setTourForm({ ...tourForm, summary: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                      <button className="btn btn--primary" type="submit">
                        {tourEdit ? 'Yadda saxla' : 'Əlavə et'}
                      </button>
                      {tourEdit && (
                        <button type="button" className="btn btn--outline" onClick={() => { setTourEdit(''); setTourForm(emptyTour) }}>
                          Ləğv et
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Tur</th>
                          <th>Məkan</th>
                          <th>Növ</th>
                          <th>Qiymət</th>
                          <th>Reytinq</th>
                          <th>Əməliyyat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {tours.map((t) => (
                          <tr key={t._id || t.slug}>
                            <td>{t.title}</td>
                            <td>{t.city}</td>
                            <td>{t.type}</td>
                            <td>{t.price} ₼</td>
                            <td>{t.rating}</td>
                            <td className="table-actions">
                              <button className="btn btn--outline btn--sm" onClick={() => editTour(t)}>
                                Redaktə
                              </button>
                              <button className="btn btn--outline btn--sm" onClick={() => act(() => api.tours.remove(t.slug), 'Tur silindi.')}>
                                Sil
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {!loading && tab === 'hotels' && (
                <>
                  <form className="form-card" onSubmit={submitHotel} style={{ marginBottom: 20 }}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
                      {hotelEdit ? `Oteli redaktə et: ${hotelEdit}` : 'Yeni otel əlavə et'}
                    </h2>
                    <div className="form-grid">
                      <div className="field">
                        <label>Otel adı</label>
                        <input className="input" required value={hotelForm.name} onChange={(e) => setHotelForm({ ...hotelForm, name: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Məkan</label>
                        <select
                          className="select"
                          value={hotelForm.citySlug}
                          onChange={(e) => {
                            const d = destinations.find((x) => x.slug === e.target.value)
                            setHotelForm({ ...hotelForm, citySlug: e.target.value, city: d?.name || hotelForm.city, image: d?.image || hotelForm.image })
                          }}
                        >
                          {destinations.map((d) => (
                            <option key={d.slug} value={d.slug}>
                              {d.name}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Ulduz</label>
                        <select className="select" value={hotelForm.stars} onChange={(e) => setHotelForm({ ...hotelForm, stars: e.target.value })}>
                          {[1, 2, 3, 4, 5].map((n) => (
                            <option key={n} value={n}>
                              {n} ulduz
                            </option>
                          ))}
                        </select>
                      </div>
                      <div className="field">
                        <label>Qiymət (₼ / gecə)</label>
                        <input type="number" min="0" className="input" value={hotelForm.price} onChange={(e) => setHotelForm({ ...hotelForm, price: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Reytinq</label>
                        <input type="number" min="0" max="5" step="0.1" className="input" value={hotelForm.rating} onChange={(e) => setHotelForm({ ...hotelForm, rating: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Rəy sayı</label>
                        <input type="number" min="0" className="input" value={hotelForm.reviews} onChange={(e) => setHotelForm({ ...hotelForm, reviews: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Şəkil yolu</label>
                        <input className="input" value={hotelForm.image} onChange={(e) => setHotelForm({ ...hotelForm, image: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Teqlər (vergüllə)</label>
                        <input className="input" value={hotelForm.tagsText} onChange={(e) => setHotelForm({ ...hotelForm, tagsText: e.target.value })} />
                      </div>
                      <div className="field full">
                        <label>Qısa təsvir</label>
                        <input className="input" required value={hotelForm.summary} onChange={(e) => setHotelForm({ ...hotelForm, summary: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                      <button className="btn btn--primary" type="submit">
                        {hotelEdit ? 'Yadda saxla' : 'Əlavə et'}
                      </button>
                      {hotelEdit && (
                        <button type="button" className="btn btn--outline" onClick={() => { setHotelEdit(''); setHotelForm(emptyHotel) }}>
                          Ləğv et
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Otel</th>
                          <th>Şəhər</th>
                          <th>Ulduz</th>
                          <th>Qiymət</th>
                          <th>Reytinq</th>
                          <th>Əməliyyat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {hotels.map((h) => (
                          <tr key={h._id || h.slug}>
                            <td>{h.name}</td>
                            <td>{h.city}</td>
                            <td>{h.stars}</td>
                            <td>{h.price} ₼</td>
                            <td>{h.rating}</td>
                            <td className="table-actions">
                              <button className="btn btn--outline btn--sm" onClick={() => editHotel(h)}>
                                Redaktə
                              </button>
                              <button className="btn btn--outline btn--sm" onClick={() => act(() => api.hotels.remove(h.slug), 'Otel silindi.')}>
                                Sil
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {!loading && tab === 'destinations' && (
                <>
                  <form className="form-card" onSubmit={submitDestination} style={{ marginBottom: 20 }}>
                    <h2 style={{ fontSize: '1.2rem', marginBottom: 14 }}>
                      {destEdit ? `Məkanı redaktə et: ${destEdit}` : 'Yeni məkan əlavə et'}
                    </h2>
                    <div className="form-grid">
                      <div className="field">
                        <label>Ad</label>
                        <input className="input" required value={destForm.name} onChange={(e) => setDestForm({ ...destForm, name: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Bölgə</label>
                        <input className="input" required value={destForm.region} onChange={(e) => setDestForm({ ...destForm, region: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Şüar</label>
                        <input className="input" value={destForm.tagline} onChange={(e) => setDestForm({ ...destForm, tagline: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Şəkil yolu</label>
                        <input className="input" value={destForm.image} onChange={(e) => setDestForm({ ...destForm, image: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Ən yaxşı vaxt</label>
                        <input className="input" value={destForm.bestSeason} onChange={(e) => setDestForm({ ...destForm, bestSeason: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Bakıdan yol</label>
                        <input className="input" value={destForm.travelTime} onChange={(e) => setDestForm({ ...destForm, travelTime: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>En (lat)</label>
                        <input type="number" step="0.0001" className="input" value={destForm.lat} onChange={(e) => setDestForm({ ...destForm, lat: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Uzunluq (lng)</label>
                        <input type="number" step="0.0001" className="input" value={destForm.lng} onChange={(e) => setDestForm({ ...destForm, lng: e.target.value })} />
                      </div>
                      <div className="field full">
                        <label>Qısa təsvir</label>
                        <input className="input" required value={destForm.short} onChange={(e) => setDestForm({ ...destForm, short: e.target.value })} />
                      </div>
                      <div className="field full">
                        <label>Təsvir (hər abzas yeni sətirdə)</label>
                        <textarea className="textarea" value={destForm.descriptionText} onChange={(e) => setDestForm({ ...destForm, descriptionText: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Görüləsi yerlər (vergüllə)</label>
                        <input className="input" value={destForm.highlightsText} onChange={(e) => setDestForm({ ...destForm, highlightsText: e.target.value })} />
                      </div>
                      <div className="field">
                        <label>Yaxşı olduğu üçün (vergüllə)</label>
                        <input className="input" value={destForm.bestForText} onChange={(e) => setDestForm({ ...destForm, bestForText: e.target.value })} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: 10, marginTop: 14, flexWrap: 'wrap' }}>
                      <button className="btn btn--primary" type="submit">
                        {destEdit ? 'Yadda saxla' : 'Əlavə et'}
                      </button>
                      {destEdit && (
                        <button type="button" className="btn btn--outline" onClick={() => { setDestEdit(''); setDestForm(emptyDestination) }}>
                          Ləğv et
                        </button>
                      )}
                    </div>
                  </form>

                  <div className="table-wrap">
                    <table className="data-table">
                      <thead>
                        <tr>
                          <th>Məkan</th>
                          <th>Bölgə</th>
                          <th>Reytinq</th>
                          <th>Rəy</th>
                          <th>Əməliyyat</th>
                        </tr>
                      </thead>
                      <tbody>
                        {destinations.map((d) => (
                          <tr key={d._id || d.slug}>
                            <td>{d.name}</td>
                            <td>{d.region}</td>
                            <td>{d.rating}</td>
                            <td>{d.reviews}</td>
                            <td className="table-actions">
                              <button className="btn btn--outline btn--sm" onClick={() => editDestination(d)}>
                                Redaktə
                              </button>
                              <button className="btn btn--outline btn--sm" onClick={() => act(() => api.destinations.remove(d.slug), 'Məkan silindi.')}>
                                Sil
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </>
              )}

              {!loading && tab === 'users' && (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Ad</th>
                        <th>E-poçt</th>
                        <th>Telefon</th>
                        <th>Rol</th>
                        <th>Qeydiyyat</th>
                        <th>Əməliyyat</th>
                      </tr>
                    </thead>
                    <tbody>
                      {users.map((u) => (
                        <tr key={u.id}>
                          <td>{u.fullName}</td>
                          <td>{u.email}</td>
                          <td>{u.phone}</td>
                          <td>
                            <span className={`badge badge--${u.role === 'admin' ? 'confirmed' : 'pending'}`}>{u.role}</span>
                          </td>
                          <td>{u.createdAt ? new Date(u.createdAt).toLocaleDateString('az-AZ') : '—'}</td>
                          <td className="table-actions">
                            <button
                              className="btn btn--outline btn--sm"
                              onClick={() => act(() => api.users.setRole(u.id, u.role === 'admin' ? 'customer' : 'admin'), 'Rol dəyişdirildi.')}
                            >
                              {u.role === 'admin' ? 'Müştəri et' : 'Admin et'}
                            </button>
                            <button className="btn btn--outline btn--sm" onClick={() => act(() => api.users.remove(u.id), 'İstifadəçi silindi.')}>
                              Sil
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

              {!loading && tab === 'reviews' && (
                <div className="table-wrap">
                  <table className="data-table">
                    <thead>
                      <tr>
                        <th>Müştəri</th>
                        <th>Məkan</th>
                        <th>Reytinq</th>
                        <th>Rəy</th>
                        <th>Tarix</th>
                        <th />
                      </tr>
                    </thead>
                    <tbody>
                      {reviews.map((r) => (
                        <tr key={r._id}>
                          <td>{r.user?.fullName || '—'}</td>
                          <td>{r.destination?.name || '—'}</td>
                          <td>{r.rating} / 5</td>
                          <td style={{ maxWidth: 320 }}>{r.comment}</td>
                          <td>{new Date(r.createdAt).toLocaleDateString('az-AZ')}</td>
                          <td className="table-actions">
                            <button className="btn btn--outline btn--sm" onClick={() => act(() => api.reviews.remove(r._id), 'Rəy silindi.')}>
                              Sil
                            </button>
                          </td>
                        </tr>
                      ))}
                      {!reviews.length && (
                        <tr>
                          <td colSpan={6} className="muted">
                            Rəy yoxdur.
                          </td>
                        </tr>
                      )}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
