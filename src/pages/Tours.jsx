import { useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { tourTypes } from '../data/tours'
import { useData } from '../context/DataContext.jsx'
import { TourCard, typeLabels } from '../components/Cards.jsx'
import { Search } from '../components/Icons.jsx'

const types = [{ value: 'hamisi', label: 'Hamısı' }, ...tourTypes]

export default function Tours() {
  const { destinations, tours, loading } = useData()
  const [params, setParams] = useSearchParams()
  const [query, setQuery] = useState('')

  const city = params.get('mekan') || 'hamisi'
  const type = params.get('tip') || 'hamisi'
  const [sort, setSort] = useState('populer')

  function setParam(key, value) {
    const next = new URLSearchParams(params)
    if (!value || value === 'hamisi') next.delete(key)
    else next.set(key, value)
    setParams(next, { replace: true })
  }

  const list = useMemo(() => {
    const q = query.trim().toLowerCase()
    const filtered = tours.filter((t) => {
      const matchCity = city === 'hamisi' || t.citySlug === city
      const matchType = type === 'hamisi' || t.type === type
      const matchQuery =
        !q || t.title.toLowerCase().includes(q) || t.summary.toLowerCase().includes(q)
      return matchCity && matchType && matchQuery
    })

    return [...filtered].sort((a, b) => {
      if (sort === 'qiymet-artan') return a.price - b.price
      if (sort === 'qiymet-azalan') return b.price - a.price
      if (sort === 'reytinq') return b.rating - a.rating
      return 0
    })
  }, [city, type, query, sort, tours])

  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span> <span>Turlar</span>
          </div>
          <h1>Qış turları</h1>
          <p>
            Günlük, həftəsonu və çoxgünlük turlar. Bələdçi, isti nəqliyyat və gecələmə qiymətə
            daxildir. Qarlı yollarda marşrut dəyişə bilər.
          </p>
        </div>
      </section>

      <section className="section section--cream">
        <div className="container">
          <div className="filter-bar">
            <div className="filter-chips">
              {types.map((t) => (
                <button
                  key={t.value}
                  type="button"
                  className={`filter-chip ${type === t.value ? 'active' : ''}`}
                  onClick={() => setParam('tip', t.value)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
              <label className="filter-search">
                <Search width={16} height={16} />
                <input
                  type="search"
                  placeholder="Tur axtar…"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  aria-label="Tur axtar"
                />
              </label>
              <select
                className="select"
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                aria-label="Sıralama"
              >
                <option value="populer">Sıralama yoxdur</option>
                <option value="qiymet-artan">Ən ucuz</option>
                <option value="qiymet-azalan">Ən bahalı</option>
                <option value="reytinq">Ən yüksək reytinq</option>
              </select>
            </div>
          </div>

          <div className="filter-bar" style={{ marginTop: -14 }}>
            <div className="filter-chips">
              <button
                type="button"
                className={`filter-chip ${city === 'hamisi' ? 'active' : ''}`}
                onClick={() => setParam('mekan', 'hamisi')}
              >
                Bütün məkanlar
              </button>
              {destinations.map((d) => (
                <button
                  key={d.slug}
                  type="button"
                  className={`filter-chip ${city === d.slug ? 'active' : ''}`}
                  onClick={() => setParam('mekan', d.slug)}
                >
                  {d.name}
                </button>
              ))}
            </div>
          </div>

          <p style={{ color: 'var(--muted)', fontSize: '0.88rem', marginBottom: 22 }}>
            {list.length} tur tapıldı
            {type !== 'hamisi' ? ` · ${typeLabels[type]}` : ''}
          </p>

          {loading && !list.length ? (
            <div className="empty">Turlar yüklənir…</div>
          ) : list.length ? (
            <div className="tour-grid">
              {list.map((t) => (
                <TourCard key={t.slug} tour={t} />
              ))}
            </div>
          ) : (
            <div className="empty">Bu seçim üzrə tur yoxdur. Filtrləri dəyişin.</div>
          )}
        </div>
      </section>
    </>
  )
}
