import { useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import { useData } from '../context/DataContext.jsx'
import { DestinationCard } from '../components/Cards.jsx'
import { Search } from '../components/Icons.jsx'

export default function Destinations() {
  const { destinations, regions, loading } = useData()
  const [region, setRegion] = useState('Hamısı')
  const [query, setQuery] = useState('')

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    return destinations.filter((d) => {
      const matchRegion = region === 'Hamısı' || d.region === region
      const matchQuery =
        !q ||
        d.name.toLowerCase().includes(q) ||
        d.region.toLowerCase().includes(q) ||
        d.short.toLowerCase().includes(q)
      return matchRegion && matchQuery
    })
  }, [region, query, destinations])

  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span> <span>Məkanlar</span>
          </div>
          <h1>Qışda gəzməli yerlər</h1>
          <p>
            19 rayon və şəhər: Bozdağın boz silsiləsindən Şahdağın qarına qədər. Bölgə seçin və
            hər məkanın səhifəsində qış vaxtı, turlar, otellər və faydalı məlumatları görün.
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-chips">
              {['Hamısı', ...regions].map((r) => (
                <button
                  key={r}
                  className={`filter-chip ${region === r ? 'active' : ''}`}
                  onClick={() => setRegion(r)}
                  type="button"
                >
                  {r}
                </button>
              ))}
            </div>

            <label className="filter-search">
              <Search width={16} height={16} />
              <input
                type="search"
                placeholder="Məkan axtar…"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                aria-label="Məkan axtar"
              />
            </label>
          </div>

          {loading && !list.length ? (
            <div className="empty">Məkanlar yüklənir…</div>
          ) : list.length ? (
            <div className="dest-grid">
              {list.map((d) => (
                <DestinationCard key={d.slug} item={d} />
              ))}
            </div>
          ) : (
            <div className="empty">Uyğun məkan tapılmadı. Başqa söz və ya bölgə sınayın.</div>
          )}
        </div>
      </section>
    </>
  )
}
