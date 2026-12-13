import { Link, useSearchParams } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { TourBookingForm } from '../components/BookingForms.jsx'
import { Calendar, Clock, MapPin, Star, Users } from '../components/Icons.jsx'
import { typeLabels } from '../components/Cards.jsx'

export default function Booking() {
  const [params] = useSearchParams()
  const { tours, getTour, loading } = useData()

  const slug = params.get('tur')
  const tour = (slug ? getTour(slug) : null) || tours[0] || null

  if (loading && !tour) {
    return (
      <section className="notfound container">
        <p style={{ color: 'var(--muted)' }}>Tur yüklənir…</p>
      </section>
    )
  }

  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span>
            <Link to="/turlar">Turlar</Link> <span>/</span> <span>Rezervasiya</span>
          </div>
          <h1>Tur rezervasiyası</h1>
          <p>Tur seçin, tarixi və iştirakçı sayını yazın. Kartla ödəniş edin; sifariş MongoDB-də saxlanılır.</p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="contact-grid">
            <div>
              <TourBookingForm initialSlug={slug || ''} />
            </div>

            <aside>
              {tour && (
                <div className="side-card">
                  <img
                    src={tour.image}
                    alt={tour.title}
                    style={{ borderRadius: 12, aspectRatio: '16/10', objectFit: 'cover', width: '100%' }}
                  />
                  <h3 style={{ marginTop: 16 }}>{tour.title}</h3>
                  <p className="muted">{tour.summary}</p>
                  <ul className="side-list">
                    <li>
                      <span>
                        <MapPin width={13} height={13} /> Məkan
                      </span>
                      <strong>{tour.city}</strong>
                    </li>
                    <li>
                      <span>
                        <Clock width={13} height={13} /> Müddət
                      </span>
                      <strong>{tour.duration}</strong>
                    </li>
                    <li>
                      <span>
                        <Users width={13} height={13} /> Qrup
                      </span>
                      <strong>{tour.groupSize}</strong>
                    </li>
                    <li>
                      <span>
                        <Star width={13} height={13} /> Reytinq
                      </span>
                      <strong>
                        {tour.rating} ({tour.reviews})
                      </strong>
                    </li>
                    <li>
                      <span>
                        <Calendar width={13} height={13} /> Növ
                      </span>
                      <strong>{typeLabels[tour.type]}</strong>
                    </li>
                  </ul>
                  <div className="price" style={{ marginTop: 16 }}>
                    {tour.price} ₼ <small>/ nəfər</small>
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
