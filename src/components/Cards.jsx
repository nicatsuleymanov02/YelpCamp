import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useFavorites } from '../context/FavoritesContext.jsx'
import { ArrowRight, Clock, Heart, MapPin, Star, Users } from './Icons.jsx'

export const typeLabels = {
  gunluk: 'Günlük tur',
  heftesonu: 'Həftəsonu',
  coxgunluk: 'Çoxgünlük',
}

function useFavToggle(kind, slug) {
  const { user } = useAuth()
  const { has, toggle } = useFavorites()
  const navigate = useNavigate()
  const active = has(kind, slug)

  const onToggle = (e) => {
    e.preventDefault()
    e.stopPropagation()
    if (!user) {
      navigate('/giris')
      return
    }
    toggle(kind, slug).catch(() => {})
  }

  return { active, onToggle }
}

function FavButton({ kind, slug, title }) {
  const { active, onToggle } = useFavToggle(kind, slug)
  return (
    <span
      role="button"
      tabIndex={0}
      className={`fav-btn ${active ? 'fav-btn--on' : ''}`}
      aria-label={active ? `${title} sevimlilərdən çıxar` : `${title} sevimlilərə əlavə et`}
      aria-pressed={active}
      onClick={onToggle}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') onToggle(e)
      }}
    >
      <Heart width={17} height={17} fill={active ? 'currentColor' : 'none'} />
    </span>
  )
}

export function DestinationCard({ item }) {
  return (
    <Link to={`/mekanlar/${item.slug}`} className="dest-card">
      <div className="dest-card-media">
        <span className="chip">{item.region}</span>
        <span className="rating">
          <Star /> {item.rating}
        </span>
        <FavButton kind="destination" slug={item.slug} title={item.name} />
        <img src={item.image} alt={item.name} loading="lazy" />
      </div>
      <div className="dest-card-body">
        <h3>{item.name}</h3>
        <p>{item.short}</p>
        <div className="dest-meta">
          <span>{item.bestFor.slice(0, 2).join(' · ')}</span>
          <span className="muted">{item.travelTime}</span>
        </div>
      </div>
    </Link>
  )
}

export function TourCard({ tour }) {
  return (
    <article className="tour-card">
      <div className="tour-media">
        <span className="tour-type">{typeLabels[tour.type]}</span>
        <img src={tour.image} alt={tour.title} loading="lazy" />
      </div>
      <div className="tour-body">
        <Link to={`/mekanlar/${tour.citySlug}`} className="tour-loc">
          <MapPin width={14} height={14} /> {tour.city}
        </Link>
        <h3>{tour.title}</h3>
        <p>{tour.summary}</p>
        <div className="tour-facts">
          <span>
            <Clock width={15} height={15} /> {tour.duration}
          </span>
          <span>
            <Users width={15} height={15} /> {tour.groupSize}
          </span>
          <span>
            <Star width={14} height={14} /> {tour.rating} ({tour.reviews})
          </span>
        </div>
      </div>
      <div className="tour-foot">
        <div className="price">
          {tour.price} ₼ <small>/ nəfər</small>
        </div>
        <Link to={`/rezervasiya?tur=${tour.slug}`} className="btn btn--primary btn--sm">
          Rezerv et <ArrowRight width={15} height={15} />
        </Link>
      </div>
    </article>
  )
}

export function HotelCard({ hotel }) {
  return (
    <article className="hotel-card">
      <div className="hotel-image">
        <span className="hotel-stars" aria-label={`${hotel.stars} ulduz`}>
          {Array.from({ length: hotel.stars }).map((_, i) => (
            <Star key={i} width={11} height={11} />
          ))}
        </span>
        <FavButton kind="hotel" slug={hotel.slug} title={hotel.name} />
        <img src={hotel.image} alt={hotel.name} loading="lazy" />
      </div>
      <div className="hotel-body">
        <span className="place">
          <MapPin width={13} height={13} /> {hotel.city}
        </span>
        <h3>{hotel.name}</h3>
        <p>{hotel.summary}</p>
        <div className="tag-row">
          {hotel.tags.map((t) => (
            <span className="tag" key={t}>
              {t}
            </span>
          ))}
        </div>
      </div>
      <div className="hotel-foot">
        <div>
          <div className="price">
            {hotel.price} ₼ <small>/ gecə</small>
          </div>
          <div className="score" style={{ marginTop: 4 }}>
            <Star /> {hotel.rating} <span>({hotel.reviews} rəy)</span>
          </div>
        </div>
        <Link to={`/otel-rezervasiya?otel=${hotel.slug}`} className="btn btn--outline btn--sm">
          Rezerv et
        </Link>
      </div>
    </article>
  )
}
