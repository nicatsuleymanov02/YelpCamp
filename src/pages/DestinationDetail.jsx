import { useCallback, useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useData } from '../context/DataContext.jsx'
import { api } from '../lib/api'
import { HotelCard, TourCard } from '../components/Cards.jsx'
import {
  ArrowRight,
  Calendar,
  Check,
  Clock,
  Compass,
  MapPin,
  Star,
} from '../components/Icons.jsx'

function Reviews({ slug }) {
  const { user } = useAuth()
  const { refresh } = useData()
  const [items, setItems] = useState([])
  const [rating, setRating] = useState(5)
  const [comment, setComment] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')
  const [busy, setBusy] = useState(false)
  const [loading, setLoading] = useState(true)

  const load = useCallback(async () => {
    try {
      const data = await api.reviews.list(slug)
      setItems(data.items || [])
      setError('')
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }, [slug])

  useEffect(() => {
    load()
  }, [load])

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await api.reviews.create({ destinationSlug: slug, rating: Number(rating), comment })
      setComment('')
      setNotice('Rəyiniz əlavə olundu.')
      await Promise.all([load(), refresh()])
      setTimeout(() => setNotice(''), 3000)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const mine = user && items.some((r) => (r.user?._id || r.user?.id) === user.id)

  return (
    <div className="stack">
      {error && <div className="form-error">{error}</div>}
      {notice && <div className="form-success">{notice}</div>}
      {loading && <div className="empty">Rəylər yüklənir…</div>}
      {!loading && !items.length && <div className="empty">Hələ rəy yoxdur. İlk rəyi siz yazın.</div>}

      {items.map((r) => (
        <div className="side-card" key={r._id} style={{ position: 'static' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <strong>{r.user?.fullName || 'Səyahətçi'}</strong>
            <span className="score">
              <Star /> {r.rating} / 5
            </span>
          </div>
          <p style={{ margin: '8px 0 0', color: 'var(--muted)', fontSize: '0.92rem' }}>{r.comment}</p>
          <span className="muted" style={{ fontSize: '0.76rem' }}>
            {new Date(r.createdAt).toLocaleDateString('az-AZ')}
          </span>
        </div>
      ))}

      {user ? (
        mine ? (
          <p className="muted" style={{ fontSize: '0.86rem' }}>Siz bu məkan üçün artıq rəy yazmısınız.</p>
        ) : (
          <form className="form-card" onSubmit={submit}>
            <h3 style={{ marginBottom: 14, fontSize: '1.1rem' }}>Rəy yazın</h3>
            <div className="form-grid">
              <div className="field">
                <label htmlFor="rv-rating">Reytinq</label>
                <select id="rv-rating" className="select" value={rating} onChange={(e) => setRating(e.target.value)}>
                  {[5, 4, 3, 2, 1].map((n) => (
                    <option key={n} value={n}>
                      {n} ulduz
                    </option>
                  ))}
                </select>
              </div>
              <div className="field full">
                <label htmlFor="rv-comment">Rəy</label>
                <textarea
                  id="rv-comment"
                  className="textarea"
                  required
                  minLength={3}
                  maxLength={800}
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Təcrübənizi paylaşın…"
                />
              </div>
            </div>
            <button className="btn btn--primary" type="submit" disabled={busy} style={{ marginTop: 12 }}>
              {busy ? 'Göndərilir…' : 'Rəyi göndər'}
            </button>
          </form>
        )
      ) : (
        <p className="muted" style={{ fontSize: '0.88rem' }}>
          Rəy yazmaq üçün <Link to="/giris" style={{ color: 'var(--forest)', fontWeight: 700 }}>hesaba daxil olun</Link>.
        </p>
      )}
    </div>
  )
}

export default function DestinationDetail() {
  const { slug } = useParams()
  const { destinations, getDestination, toursForCity, hotelsForCity, loading } = useData()
  const place = getDestination(slug)

  if (!place && loading) {
    return (
      <section className="notfound container">
        <p style={{ color: 'var(--muted)' }}>Məkan yüklənir…</p>
      </section>
    )
  }

  if (!place) {
    return (
      <section className="notfound container">
        <h1>404</h1>
        <p style={{ color: 'var(--muted)', margin: '12px 0 24px' }}>
          Bu məkan tapılmadı. Digər istiqamətlərə baxın.
        </p>
        <Link to="/mekanlar" className="btn btn--primary">
          Məkanlara qayıt
        </Link>
      </section>
    )
  }

  const cityTours = toursForCity(place.slug)
  const cityHotels = hotelsForCity(place.slug)
  const others = destinations.filter((d) => d.slug !== place.slug).slice(0, 3)
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${place.coordinates.lat},${place.coordinates.lng}`

  return (
    <>
      <section className="detail-top">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span>
            <Link to="/mekanlar">Məkanlar</Link> <span>/</span> <span>{place.name}</span>
          </div>
          <span className="eyebrow">{place.region} · {place.tagline}</span>
          <h1>{place.name}</h1>
          <p className="sub">{place.short}</p>
          <div className="detail-meta">
            <span>
              <Star filled /> {place.rating} ({place.reviews} rəy)
            </span>
            <span>
              <MapPin /> {place.coordinates.lat.toFixed(4)}, {place.coordinates.lng.toFixed(4)}
            </span>
            <span>
              <Calendar /> Ən yaxşı vaxt: {place.bestSeason}
            </span>
            <span>
              <Clock /> {place.travelTime}
            </span>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="detail-hero-img">
          <img src={place.image} alt={place.name} fetchpriority="high" />
        </div>
        <div className="gallery-strip">
          {place.gallery.map((src, i) => (
            <img key={src + i} src={src} alt={`${place.name} — şəkil ${i + 1}`} loading="lazy" />
          ))}
        </div>

        <div className="detail-layout">
          <div className="detail-main">
            <h2>Haqqında</h2>
            <p className="prose-lead">{place.description[0]}</p>
            <p>{place.description[1]}</p>

            <h2>Mütləq görüləsi yerlər</h2>
            <ul className="highlight-list">
              {place.highlights.map((h) => (
                <li key={h}>
                  <Check width={16} height={16} /> {h}
                </li>
              ))}
            </ul>

            <h2>Faydalı məlumat</h2>
            <div className="info-grid">
              <div className="info-item">
                <span>Bölgə</span>
                <strong>{place.region}</strong>
              </div>
              <div className="info-item">
                <span>Ən yaxşı vaxt</span>
                <strong>{place.bestSeason}</strong>
              </div>
              <div className="info-item">
                <span>Bakıdan yol</span>
                <strong>{place.travelTime}</strong>
              </div>
              <div className="info-item">
                <span>Yaxşı olduğu üçün</span>
                <strong>{place.bestFor.join(', ')}</strong>
              </div>
            </div>

            <h2>Yerləşmə</h2>
            <div
              className="info-item"
              style={{ display: 'flex', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', alignItems: 'center' }}
            >
              <div>
                <span>Koordinatlar</span>
                <strong>
                  {place.coordinates.lat}, {place.coordinates.lng}
                </strong>
              </div>
              <a className="btn btn--outline btn--sm" href={mapsUrl} target="_blank" rel="noreferrer">
                <MapPin width={15} height={15} /> Xəritədə bax
              </a>
            </div>

            <h2>Rəylər və reytinqlər</h2>
            <Reviews slug={place.slug} />

            <h2>
              {place.name} üçün turlar{' '}
              {cityTours.length ? <span style={{ color: 'var(--muted)' }}>({cityTours.length})</span> : null}
            </h2>
            {cityTours.length ? (
              <div className="tour-grid">
                {cityTours.map((t) => (
                  <TourCard key={t.slug} tour={t} />
                ))}
              </div>
            ) : (
              <div className="empty">Bu məkan üçün tur tezliklə əlavə olunacaq.</div>
            )}

            <h2>Yaxınlıqdakı otellər</h2>
            {cityHotels.length ? (
              <div className="hotel-grid">
                {cityHotels.map((h) => (
                  <HotelCard key={h.slug} hotel={h} />
                ))}
              </div>
            ) : (
              <div className="empty">Bu bölgədə otel məlumatı hazırlanır.</div>
            )}
          </div>

          <aside>
            <div className="side-card">
              <h3>Səyahətini planlaşdır</h3>
              <p className="muted">
                Bələdçi ilə fərdi marşrut, otel rezervasiyası və ya qrup turu — hamısını biz edirik.
              </p>
              <ul className="side-list">
                <li>
                  <span>Tur sayı</span>
                  <strong>{cityTours.length} proqram</strong>
                </li>
                <li>
                  <span>Otel</span>
                  <strong>{cityHotels.length} seçim</strong>
                </li>
                <li>
                  <span>Reytinq</span>
                  <strong>
                    {place.rating} / 5
                  </strong>
                </li>
                <li>
                  <span>Bakıdan</span>
                  <strong>{place.travelTime}</strong>
                </li>
              </ul>
              <Link to={`/elaqe?mekan=${place.slug}`} className="btn btn--primary btn--block">
                Sorğu göndər <ArrowRight width={15} height={15} />
              </Link>
              <Link to="/turlar" className="btn btn--outline btn--block">
                Bütün turlar
              </Link>
            </div>

            <div className="side-card" style={{ marginTop: 20 }}>
              <h3>Digər məkanlar</h3>
              <div className="mini-list" style={{ marginTop: 16 }}>
                {others.map((d) => (
                  <Link key={d.slug} to={`/mekanlar/${d.slug}`} className="mini-tour">
                    <img src={d.image} alt={d.name} loading="lazy" />
                    <div>
                      <h4>{d.name}</h4>
                      <p>
                        <Compass width={12} height={12} /> {d.region}
                      </p>
                    </div>
                  </Link>
                ))}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </>
  )
}
