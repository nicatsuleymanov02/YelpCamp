import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { HotelCard } from '../components/Cards.jsx'
import { Search } from '../components/Icons.jsx'

export default function Hotels() {
  const { hotels, loading } = useData()
  const hotelCities = [...new Set(hotels.map((h) => h.city))]
  const [city, setCity] = useState('Hamısı')
  const [query, setQuery] = useState('')
  const [sort, setSort] = useState('populer')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = hotels.filter((h) => {
      const matchCity = city === 'Hamısı' || h.city === city
      const matchQuery =
        !q || h.name.toLowerCase().includes(q) || h.city.toLowerCase().includes(q)
      return matchCity && matchQuery
    })

    return [...filtered].sort((a, b) => {
      if (sort === 'qiymet') return a.price - b.price
      if (sort === 'reytinq') return b.rating - a.rating
      return b.reviews - a.reviews
    })
  }, [city, query, sort, hotels])

  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span> <span>Otellər</span>
          </div>
          <h1>Otellər</h1>
          <p>
            Şöminəli dağ lodjları və isti hovuzlu şəhər otelləri. Qiymətlər, reytinqlər və şəkillər
            bir yerdə — rəy, qiymət və ya reytinqə görə sıralayın.
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-chips">
              {['Hamısı', ...hotelCities].map((c) => (
                <button
                  key={c}
                  type="button"
                  className={`filter-chip ${city === c ? 'active' : ''}`}
                  onClick={() => setCity(c)}
                >
                  {c}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <label className="filter-search">
                <Search width={16} height={16} />
                <input
                  type="search"
                  placeholder="Otel axtar…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Otel axtar"
                />
              </label>
              <select
                className="select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sıralama"
              >
                <option value="populer">Populyarlıq</option>
                <option value="qiymet">Ən ucuz</option>
                <option value="reytinq">Ən yüksək reytinq</option>
              </select>
            </div>
          </div>

          {loading && !list.length ? (
            <div className="empty">Otellər yüklənir…</div>
          ) : list.length ? (
            <div className="hotel-grid">
              {list.map((h) => (
                <HotelCard key={h.slug} hotel={h} />
              ))}
            </div>
          ) : (
            <div className="empty">Uyğun otel tapılmadı.</div>
          )}
        </div>
      </section>
    </>
  )
}
