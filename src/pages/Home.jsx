import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { tourTypes } from '../data/tours'
import { useData } from '../context/DataContext.jsx'
import { DestinationCard, HotelCard, TourCard } from '../components/Cards.jsx'
import {
  ArrowRight,
  Bus,
  Compass,
  Heart,
  Search,
  Shield,
  Sparkles,
} from '../components/Icons.jsx'

export default function Home() {
  const navigate = useNavigate()
  const { destinations, tours, hotels } = useData()

  const featuredTours = (tours.filter((t) => t.featured).length
    ? tours.filter((t) => t.featured)
    : tours
  ).slice(0, 3)
  const topDestinations = destinations.slice(0, 6)
  const topHotels = hotels.slice(0, 3)
  const [place, setPlace] = useState('')
  const [type, setType] = useState('')
  const [guests, setGuests] = useState('2')

  function onSearch(e) {
    e.preventDefault()
    const params = new URLSearchParams()
    if (place) params.set('mekan', place)
    if (type) params.set('tip', type)
    if (guests) params.set('nefer', guests)
    navigate(`/turlar?${params.toString()}`)
  }

  return (
    <>
      <section className="hero">
        <div className="hero-media">
          <img
            src="/images/hero.jpg"
            alt="Mingəçəvir yaxınlığında Bozdağ silsiləsi qışda"
            fetchpriority="high"
          />
        </div>
        <div className="hero-overlay" />

        <div className="container">
          <div className="hero-content">
            <span className="eyebrow">Qışda Azərbaycan</span>
            <h1>
              Qar altında Azərbaycan <em>başqa görünür</em>.
            </h1>
            <p className="hero-sub">
              Bozdağın boz silsiləsindən Şahdağın qarına, Şəkinin isti kafelərindən Bakının
              işıqlarına qədər — qış səyahətini bir yerdə planlaşdır.
            </p>

            <div className="hero-tags">
              {['Xizək', 'Qarlı dağlar', 'Tarixi şəhərlər', 'İsti çay', 'Spa və müalicə'].map((t) => (
                <span className="hero-tag" key={t}>
                  {t}
                </span>
              ))}
            </div>

            <form className="search-card" onSubmit={onSearch}>
              <div className="search-row">
                <div className="field">
                  <label htmlFor="home-place">Hara gedirsiniz?</label>
                  <select
                    id="home-place"
                    className="select"
                    value={place}
                    onChange={(e) => setPlace(e.target.value)}
                  >
                    <option value="">Bütün məkanlar</option>
                    {destinations.map((d) => (
                      <option key={d.slug} value={d.slug}>
                        {d.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="home-type">Tur növü</label>
                  <select
                    id="home-type"
                    className="select"
                    value={type}
                    onChange={(e) => setType(e.target.value)}
                  >
                    <option value="">Hamısı</option>
                    {tourTypes.map((t) => (
                      <option key={t.value} value={t.value}>
                        {t.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="field">
                  <label htmlFor="home-guests">Nəfər sayı</label>
                  <select
                    id="home-guests"
                    className="select"
                    value={guests}
                    onChange={(e) => setGuests(e.target.value)}
                  >
                    {['1', '2', '3', '4', '5', '6+'].map((n) => (
                      <option key={n} value={n}>
                        {n} nəfər
                      </option>
                    ))}
                  </select>
                </div>

                <button className="btn btn--primary search-submit" type="submit">
                  <Search width={17} height={17} /> Tur tap
                </button>
              </div>
              <p className="search-hint">
                <b>Populyar:</b> Qəbələ · Şahdağ · Şəki · Mingəçevir · Naftalan
              </p>
            </form>
          </div>
        </div>
      </section>

      <div className="container">
        <div className="stats">
          <div className="stat">
            <strong>{destinations.length}</strong>
            <span>Gəzməli məkan</span>
          </div>
          <div className="stat">
            <strong>{tours.length}</strong>
            <span>Tur proqramı</span>
          </div>
          <div className="stat">
            <strong>{hotels.length}</strong>
            <span>Otel tərəfdaşı</span>
          </div>
          <div className="stat">
            <strong>9 000+</strong>
            <span>Məmnun səyahətçi</span>
          </div>
        </div>
      </div>

      <section className="section section--cream">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Gəzməli yerlər</span>
              <h2 className="h2">Qışda gəzməli 19 məkan</h2>
              <p className="lede">
                Qarlı dağ kəndlərindən boz sahillərə qədər — hər rayon üçün ən yaxşı qış vaxtı,
                marşrut və tur təklifləri.
              </p>
            </div>
            <Link to="/mekanlar" className="link-arrow">
              Bütün məkanlar <ArrowRight width={16} height={16} />
            </Link>
          </div>

          <div className="dest-grid">
            {topDestinations.map((d) => (
              <DestinationCard key={d.slug} item={d} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Turlar</span>
              <h2 className="h2">Qış tur paketləri</h2>
              <p className="lede">
                Günlük gəzintilər, qarlı həftəsonu qaçışları və çoxgünlük marşrutlar. Bələdçi,
                nəqliyyat və isti gecələmə daxildir.
              </p>
            </div>
            <Link to="/turlar" className="link-arrow">
              Bütün turlar <ArrowRight width={16} height={16} />
            </Link>
          </div>

          <div className="tour-grid">
            {featuredTours.map((t) => (
              <TourCard key={t.slug} tour={t} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Otellər</span>
              <h2 className="h2">Qışda isti qalacaq yerlər</h2>
              <p className="lede">
                Şöminəli dağ lodjlarından isti hovuzlu şəhər otellərinə qədər — qiymət, reytinq
                və məlumatlar bir siyahıda.
              </p>
            </div>
            <Link to="/oteller" className="link-arrow">
              Bütün otellər <ArrowRight width={16} height={16} />
            </Link>
          </div>

          <div className="hotel-grid">
            {topHotels.map((h) => (
              <HotelCard key={h.slug} hotel={h} />
            ))}
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Niyə YelpCamp?</span>
              <h2 className="h2">Qış səyahətini planlamaq asan olmalıdır</h2>
            </div>
          </div>
          <div className="features">
            <div className="feature">
              <div className="feature-icon">
                <Compass />
              </div>
              <h3>Yerli bilik</h3>
              <p>
                Qarlı yollar, bağlı keçidlər və ən yaxşı qış vaxtı — hər məkan üçün yerli
                bələdçilərin təcrübəsi ilə.
              </p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <Shield />
              </div>
              <h3>Şəffaf qiymət</h3>
              <p>
                Tur və otel qiymətləri əvvəlcədən göstərilir. Qış mövsümü üçün endirimlər də
                siyahıda görünür.
              </p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <Heart />
              </div>
              <h3>Fərdi yanaşma</h3>
              <p>
                Ailəvi istirahət, xizək həftəsonu və ya sakit müalicə — planı sizə uyğun qururuq.
              </p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <Bus />
              </div>
              <h3>Rahat nəqliyyat</h3>
              <p>
                Bütün turlarda isti salonlu müasir avtobus və təcrübəli sürücü təmin olunur.
              </p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <Sparkles />
              </div>
              <h3>Seçilmiş otellər</h3>
              <p>Yalnız yoxlanılmış, isti və rahat otellərlə işləyirik.</p>
            </div>
            <div className="feature">
              <div className="feature-icon">
                <ArrowRight />
              </div>
              <h3>Sürətli dəstək</h3>
              <p>Rezervasiya və suallarınıza gün ərzində cavab veririk.</p>
            </div>
          </div>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta">
            <img src="/images/about.jpg" alt="Dağlarda yürüş edən səyahətçilər" loading="lazy" />
            <div>
              <h2>Bu qış səyahətin burada başlayır</h2>
              <p>
                Hesab yarat, sevimli məkanları saxla və qış turunu bir neçə kliklə tamamla.
              </p>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/qeydiyyat" className="btn btn--gold">
                Hesab yarat
              </Link>
              <Link to="/turlar" className="btn btn--ghost">
                Turlara bax
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
