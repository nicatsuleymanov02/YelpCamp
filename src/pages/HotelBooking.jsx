import { Link, useSearchParams } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { HotelBookingForm } from '../components/BookingForms.jsx'
import { MapPin, Star } from '../components/Icons.jsx'

export default function HotelBooking() {
  const [params] = useSearchParams()
  const { hotels, loading } = useData()
  const slug = params.get('otel') || ''
  const hotel = hotels.find((h) => h.slug === slug) || hotels[0] || null

  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span>
            <Link to="/oteller">Otellər</Link> <span>/</span> <span>Rezervasiya</span>
          </div>
          <h1>Otel rezervasiyası</h1>
          <p>Otel seçin, tarixləri yazın. Qiymət qalma müddətinə görə hesablanır, ödəniş kartla edilir.</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="contact-grid">
            <div>
              {loading && !hotel ? (
                <div className="empty">Otellər yüklənir…</div>
              ) : (
                <HotelBookingForm initialSlug={slug} />
              )}
            </div>

            <aside>
              {hotel && (
                <div className="side-card">
                  <img
                    src={hotel.image}
                    alt={hotel.name}
                    style={{ borderRadius: 12, aspectRatio: '16/10', objectFit: 'cover', width: '100%' }}
                  />
                  <h3 style={{ marginTop: 16 }}>{hotel.name}</h3>
                  <p className="muted">{hotel.summary}</p>
                  <ul className="side-list">
                    <li>
                      <span>
                        <MapPin width={13} height={13} /> Şəhər
                      </span>
                      <strong>{hotel.city}</strong>
                    </li>
                    <li>
                      <span>
                        <Star width={13} height={13} /> Reytinq
                      </span>
                      <strong>
                        {hotel.rating} ({hotel.reviews})
                      </strong>
                    </li>
                    <li>
                      <span>Ulduz</span>
                      <strong>{hotel.stars} ulduz</strong>
                    </li>
                  </ul>
                  <div className="price" style={{ marginTop: 16 }}>
                    {hotel.price} ₼ <small>/ gecə</small>
                  </div>
                </div>
              )}
            </aside>
          </div>
        </div>
      </section>
    </>
  )
}
