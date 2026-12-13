import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { useNotifications } from '../context/NotificationsContext.jsx'
import { Close, Menu } from './Icons.jsx'

const links = [
  { to: '/', label: 'Ana səhifə' },
  { to: '/mekanlar', label: 'Məkanlar' },
  { to: '/turlar', label: 'Turlar' },
  { to: '/oteller', label: 'Otellər' },
  { to: '/haqqimizda', label: 'Haqqımızda' },
  { to: '/elaqe', label: 'Əlaqə' },
]

function BellIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M18 8a6 6 0 1 0-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
      <path d="M13.7 21a2 2 0 0 1-3.4 0" />
    </svg>
  )
}

export default function Navbar() {
  const [scrolled, setScrolled] = useState(false)
  const [open, setOpen] = useState(false)
  const [bellOpen, setBellOpen] = useState(false)
  const bellRef = useRef(null)
  const { pathname } = useLocation()
  const navigate = useNavigate()
  const { user, isAdmin, logout } = useAuth()
  const { items: notifications, unread, markRead, markAllRead } = useNotifications()

  const isHome = pathname === '/'
  const solid = scrolled || !isHome

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  useEffect(() => {
    setOpen(false)
    setBellOpen(false)
  }, [pathname])

  useEffect(() => {
    function onClickOutside(e) {
      if (bellRef.current && !bellRef.current.contains(e.target)) setBellOpen(false)
    }
    document.addEventListener('mousedown', onClickOutside)
    return () => document.removeEventListener('mousedown', onClickOutside)
  }, [])

  const displayName = user?.fullName || user?.name || ''

  return (
    <header className={`nav ${solid ? 'is-solid' : ''}`}>
      <div className="container">
        <div className="nav-inner">
          <Link to="/" className="brand" aria-label="YelpCamp ana səhifə">
            <span className="brand-mark" aria-hidden="true">
              ▲
            </span>
            <span>
              YelpCamp
              <small>Azərbaycan səyahəti</small>
            </span>
          </Link>

          <nav className="nav-links" aria-label="Əsas menyu">
            {links.map((l) => (
              <NavLink
                key={l.to}
                to={l.to}
                end={l.to === '/'}
                className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}
              >
                {l.label}
              </NavLink>
            ))}
            {isAdmin && (
              <NavLink to="/admin" className={({ isActive }) => `nav-link ${isActive ? 'active' : ''}`}>
                Admin
              </NavLink>
            )}
          </nav>

          <div className="nav-actions">
            {user ? (
              <>
                <div className="notif-bell" ref={bellRef}>
                  <button
                    type="button"
                    className="icon-btn"
                    aria-label={`Bildirişlər (${unread} oxunmamış)`}
                    aria-expanded={bellOpen}
                    onClick={() => setBellOpen((v) => !v)}
                  >
                    <BellIcon />
                    {unread > 0 && <span className="badge-dot">{unread > 9 ? '9+' : unread}</span>}
                  </button>

                  {bellOpen && (
                    <div className="notif-drop">
                      <div className="notif-drop-head">
                        <strong>Bildirişlər</strong>
                        <button type="button" className="btn btn--outline btn--sm" onClick={markAllRead}>
                          Hamısını oxu
                        </button>
                      </div>
                      {!notifications.length && <p className="muted" style={{ padding: 10 }}>Bildiriş yoxdur.</p>}
                      {notifications.slice(0, 5).map((n) => (
                        <button
                          key={n._id}
                          type="button"
                          className={`notif-drop-item ${n.read ? '' : 'unread'}`}
                          onClick={() => {
                            markRead(n._id)
                            setBellOpen(false)
                            navigate(n.link || '/hesab?tab=notifications')
                          }}
                        >
                          <b>{n.title}</b>
                          <span>{n.body}</span>
                        </button>
                      ))}
                      <Link
                        to="/hesab?tab=notifications"
                        className="btn btn--outline btn--block btn--sm"
                        style={{ marginTop: 6 }}
                      >
                        Hamısına bax
                      </Link>
                    </div>
                  )}
                </div>

                <Link to="/hesab" className="user-pill" title="Hesabım">
                  <span>{displayName.split(' ')[0]}</span>
                  <span className="avatar">{displayName.charAt(0).toUpperCase()}</span>
                </Link>
                <button
                  className="btn btn--outline btn--sm"
                  onClick={() => {
                    logout()
                    navigate('/')
                  }}
                >
                  Çıxış
                </button>
              </>
            ) : (
              <>
                <Link to="/giris" className="btn btn--outline btn--sm">
                  Giriş
                </Link>
                <Link to="/qeydiyyat" className="btn btn--primary btn--sm">
                  Qeydiyyat
                </Link>
              </>
            )}
            <button
              className="icon-btn burger"
              aria-label={open ? 'Menyunu bağla' : 'Menyunu aç'}
              aria-expanded={open}
              onClick={() => setOpen((v) => !v)}
            >
              {open ? <Close /> : <Menu />}
            </button>
          </div>
        </div>
      </div>

      <div className={`mobile-menu ${open ? 'open' : ''}`}>
        <div className="mobile-menu-inner">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.to === '/'} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          {user && (
            <NavLink to="/hesab" onClick={() => setOpen(false)}>
              Hesabım
            </NavLink>
          )}
          {user && (
            <NavLink to="/hesab?tab=notifications" onClick={() => setOpen(false)}>
              Bildirişlər{unread ? ` (${unread})` : ''}
            </NavLink>
          )}
          {isAdmin && (
            <NavLink to="/admin" onClick={() => setOpen(false)}>
              Admin paneli
            </NavLink>
          )}
          {!user ? (
            <Link to="/giris" className="btn btn--primary" onClick={() => setOpen(false)}>
              Hesaba giriş
            </Link>
          ) : (
            <button
              className="btn btn--outline"
              onClick={() => {
                logout()
                setOpen(false)
                navigate('/')
              }}
            >
              Çıxış et
            </button>
          )}
        </div>
      </div>
    </header>
  )
}
