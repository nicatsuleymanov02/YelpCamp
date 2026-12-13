import { useCallback, useEffect, useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { useNotifications } from '../context/NotificationsContext.jsx'
import { api } from '../lib/api'
import { HotelBookingForm, TourBookingForm } from '../components/BookingForms.jsx'
import {
  bookingCreated,
  bookingDates,
  bookingMeta,
  bookingTitle,
  kindLabels,
  paymentLabel,
  statusLabels,
} from '../lib/bookings.js'

const tabs = [
  ['profile', 'Şəxsi məlumatlar'],
  ['bookings', 'Sifarişlərim'],
  ['tour', 'Tur rezervasiyası'],
  ['hotel', 'Otel rezervasiyası'],
  ['favorites', 'Sevimlilər'],
  ['notifications', 'Bildirişlər'],
]

export default function Account() {
  const { user, ready, logout, updateUser } = useAuth()
  const { items: favorites, remove: removeFavorite } = useFavorites()
  const {
    items: notifications,
    unread,
    markRead,
    markAllRead,
    remove: removeNotification,
    reload: reloadNotifications,
  } = useNotifications()
  const navigate = useNavigate()
  const [params, setParams] = useSearchParams()
  const tab = params.get('tab') || 'profile'

  const [bookings, setBookings] = useState([])
  const [filter, setFilter] = useState('all')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [loading, setLoading] = useState(true)

  const [profile, setProfile] = useState({ fullName: '', email: '', phone: '' })
  const [profileBusy, setProfileBusy] = useState(false)

  useEffect(() => {
    if (ready && !user) navigate('/giris', { replace: true })
  }, [ready, user, navigate])

  useEffect(() => {
    if (user) {
      setProfile({ fullName: user.fullName || user.name || '', email: user.email || '', phone: user.phone || '' })
    }
  }, [user])

  const loadBookings = useCallback(async () => {
    if (!user) return
    setLoading(true)
    try {
      const { items } = await api.bookings.mine()
      setBookings(items)
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [user])

  useEffect(() => {
    loadBookings()
  }, [loadBookings])

  function flash(message) {
    setNotice(message)
    setTimeout(() => setNotice(''), 3000)
  }

  async function saveProfile(e) {
    e.preventDefault()
    setProfileBusy(true)
    setError('')
    try {
      const { user: fresh } = await api.auth.update(profile)
      updateUser(fresh)
      flash('Profil məlumatları yeniləndi.')
    } catch (err) {
      setError(err.message)
    } finally {
      setProfileBusy(false)
    }
  }

  async function cancelBooking(id) {
    try {
      const { item } = await api.bookings.cancel(id)
      setBookings((list) => list.map((b) => (b._id === id ? item : b)))
      flash('Sifariş ləğv edildi.')
      reloadNotifications()
    } catch (err) {
      setError(err.message)
    }
  }

  async function removeFav(kind, slug) {
    try {
      await removeFavorite(kind, slug)
      flash('Sevimlilərdən çıxarıldı.')
    } catch (err) {
      setError(err.message)
    }
  }

  if (!user) return null

  const shownBookings = bookings.filter((b) => filter === 'all' || b.kind === filter)

  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span> <span>Hesabım</span>
          </div>
          <h1>Salam, {user.fullName || user.name}</h1>
          <p>Şəxsi məlumatlarınız, sifarişləriniz, sevimliləriniz və bildirişləriniz burada.</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="dash">
            <aside className="dash-side">
              <div className="side-card" style={{ position: 'static' }}>
                <div className="dash-user">
                  <span className="avatar avatar--lg">{(user.fullName || user.name || '?').charAt(0).toUpperCase()}</span>
                  <div>
                    <strong>{user.fullName || user.name}</strong>
                    <span className="muted">{user.email}</span>
                  </div>
                </div>
                <nav className="dash-nav">
                  {tabs.map(([key, label]) => (
                    <button
                      key={key}
                      type="button"
                      className={`dash-link ${tab === key ? 'active' : ''}`}
                      onClick={() => setParams({ tab: key }, { replace: true })}
                    >
                      {label}
                      {key === 'notifications' && unread > 0 && <span className="count-pill">{unread}</span>}
                      {key === 'bookings' && <span className="count-pill count-pill--muted">{bookings.length}</span>}
                    </button>
                  ))}
                  {user.role === 'admin' && <Link to="/admin" className="dash-link">Admin paneli</Link>}
                </nav>
                <button
                  type="button"
                  className="btn btn--outline btn--block"
                  style={{ marginTop: 16 }}
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                >
                  Çıxış et
                </button>
              </div>
            </aside>

            <div className="dash-main">
              {error && <div className="form-error">{error}</div>}
              {notice && <div className="form-success">{notice}</div>}

              {tab === 'profile' && (
                <form className="form-card" onSubmit={saveProfile}>
                  <h2 style={{ fontSize: '1.3rem', marginBottom: 16 }}>Şəxsi məlumatlar</h2>
                  <div className="form-grid">
                    <div className="field">
                      <label htmlFor="p-name">Ad və soyad</label>
                      <input
                        id="p-name"
                        className="input"
                        required
                        value={profile.fullName}
                        onChange={(e) => setProfile({ ...profile, fullName: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="p-email">E-poçt</label>
                      <input
                        id="p-email"
                        type="email"
                        className="input"
                        required
                        value={profile.email}
                        onChange={(e) => setProfile({ ...profile, email: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label htmlFor="p-phone">Telefon</label>
                      <input
                        id="p-phone"
                        className="input"
                        required
                        value={profile.phone}
                        onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
                      />
                    </div>
                    <div className="field">
                      <label>Rol</label>
                      <input className="input" value={user.role === 'admin' ? 'Admin' : 'Müştəri'} disabled />
                    </div>
                  </div>
                  <button className="btn btn--primary" type="submit" disabled={profileBusy} style={{ marginTop: 16 }}>
                    {profileBusy ? 'Yadda saxlanılır…' : 'Profili yenilə'}
                  </button>
                </form>
              )}

              {tab === 'bookings' && (
                <div>
                  <div className="section-head" style={{ marginBottom: 16 }}>
                    <h2 style={{ fontSize: '1.3rem' }}>Sifarişlərim</h2>
                    <div className="filter-chips">
                      {[
                        ['all', 'Hamısı'],
                        ['tour', 'Turlar'],
                        ['hotel', 'Otellər'],
                      ].map(([key, label]) => (
                        <button
                          key={key}
                          type="button"
                          className={`filter-chip ${filter === key ? 'active' : ''}`}
                          onClick={() => setFilter(key)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {loading && <div className="empty">Yüklənir…</div>}
                  {!loading && !shownBookings.length && (
                    <div className="empty">
                      Hələ sifarişiniz yoxdur.{' '}
                      <Link to="/turlar" style={{ color: 'var(--forest)', fontWeight: 700 }}>
                        Turlara bax
                      </Link>
                    </div>
                  )}

                  <div className="stack">
                    {shownBookings.map((b) => (
                      <div className="side-card" key={b._id} style={{ position: 'static' }}>
                        <div className="booking-head">
                          <div>
                            <span className="badge badge--kind">{kindLabels[b.kind] || 'Tur'}</span>
                            <h3 style={{ fontSize: '1.05rem', marginTop: 6 }}>{bookingTitle(b)}</h3>
                            <p className="muted">
                              {bookingDates(b)} · {bookingMeta(b)} ·{' '}
                              <span className="nowrap">{b.totalPrice} ₼</span>
                            </p>
                            <p className="muted" style={{ fontSize: '0.8rem' }}>
                              Sifariş tarixi: {bookingCreated(b)}
                            </p>
                            <p className="muted" style={{ fontSize: '0.8rem' }}>
                              Ödəniş: <span className="nowrap">{paymentLabel(b)}</span>
                            </p>
                          </div>
                          <span className={`badge badge--${b.status}`}>{statusLabels[b.status]}</span>
                        </div>
                        {b.notes && <p className="booking-note">Qeyd: {b.notes}</p>}
                        {b.status !== 'cancelled' && (
                          <button
                            className="btn btn--outline btn--sm"
                            style={{ marginTop: 12 }}
                            onClick={() => cancelBooking(b._id)}
                          >
                            Sifarişi ləğv et
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {tab === 'tour' && (
                <TourBookingForm
                  onCreated={() => {
                    loadBookings()
                    reloadNotifications()
                  }}
                />
              )}
              {tab === 'hotel' && (
                <HotelBookingForm
                  onCreated={() => {
                    loadBookings()
                    reloadNotifications()
                  }}
                />
              )}

              {tab === 'favorites' && (
                <div>
                  <h2 style={{ fontSize: '1.3rem', marginBottom: 16 }}>Sevimlilər</h2>
                  {!favorites.length ? (
                    <div className="empty">
                      Hələ sevimli yoxdur. Məkan və ya otel kartındakı ürək düyməsini basın.
                    </div>
                  ) : (
                    <div className="fav-grid">
                      {favorites.map((f) => (
                        <div className="fav-card" key={`${f.kind}-${f.slug}`}>
                          <img src={f.image} alt={f.title} loading="lazy" />
                          <div className="fav-body">
                            <span className="muted" style={{ fontSize: '0.78rem' }}>
                              {kindLabels[f.kind] === 'Otel' ? 'Otel' : 'Məkan'} · {f.subtitle}
                            </span>
                            <h3>{f.title}</h3>
                            {f.price ? <strong>{f.price} ₼ / gecə</strong> : null}
                            <div style={{ display: 'flex', gap: 8, marginTop: 10, flexWrap: 'wrap' }}>
                              <Link
                                to={f.kind === 'destination' ? `/mekanlar/${f.slug}` : `/otel-rezervasiya?otel=${f.slug}`}
                                className="btn btn--outline btn--sm"
                              >
                                Aç
                              </Link>
                              <button
                                type="button"
                                className="btn btn--outline btn--sm"
                                onClick={() => removeFav(f.kind, f.slug)}
                              >
                                Çıxar
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}

              {tab === 'notifications' && (
                <div>
                  <div className="section-head" style={{ marginBottom: 16 }}>
                    <h2 style={{ fontSize: '1.3rem' }}>Bildirişlər</h2>
                    {notifications.length > 0 && (
                      <button type="button" className="btn btn--outline btn--sm" onClick={markAllRead}>
                        Hamısını oxu
                      </button>
                    )}
                  </div>
                  {!notifications.length ? (
                    <div className="empty">Bildiriş yoxdur.</div>
                  ) : (
                    <div className="stack">
                      {notifications.map((n) => (
                        <div className={`notif-item ${n.read ? '' : 'notif-item--unread'}`} key={n._id}>
                          <div>
                            <strong>{n.title}</strong>
                            <p className="muted">{n.body}</p>
                            <span className="muted" style={{ fontSize: '0.76rem' }}>
                              {new Date(n.createdAt).toLocaleString('az-AZ')}
                            </span>
                          </div>
                          <div style={{ display: 'flex', gap: 8 }}>
                            {!n.read && (
                              <button type="button" className="btn btn--outline btn--sm" onClick={() => markRead(n._id)}>
                                Oxu
                              </button>
                            )}
                            <button type="button" className="btn btn--outline btn--sm" onClick={() => removeNotification(n._id)}>
                              Sil
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
