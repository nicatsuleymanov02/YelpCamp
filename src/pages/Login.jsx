import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Check } from '../components/Icons.jsx'

export default function Login() {
  const { login } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()
  const [form, setForm] = useState({ email: '', password: '' })
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function onSubmit(e) {
    e.preventDefault()
    setError('')
    setBusy(true)
    try {
      await login(form)
      navigate(location.state?.from || '/')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src="/images/susa.jpg" alt="Şuşa dağları" />
        <span className="eyebrow">YelpCamp</span>
        <h2>Xoş gəlmisiniz</h2>
        <p>Hesabınıza daxil olun və planlarınızı davam etdirin.</p>
        <ul className="checks">
          <li>
            <Check width={16} height={16} /> Sevimli məkanları saxla
          </li>
          <li>
            <Check width={16} height={16} /> Rezervasiyaları izlə
          </li>
          <li>
            <Check width={16} height={16} /> Fərdi endirimlər al
          </li>
        </ul>
      </div>

      <div className="auth-form-wrap">
        <div className="auth-card">
          <h1>Hesaba giriş</h1>
          <p>E-poçt və şifrənizi yazın.</p>

          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="login-email">E-poçt</label>
              <input
                id="login-email"
                type="email"
                className="input"
                autoComplete="email"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                placeholder="aydin@mail.com"
              />
            </div>
            <div className="field">
              <label htmlFor="login-pass">Şifrə</label>
              <input
                id="login-pass"
                type="password"
                className="input"
                autoComplete="current-password"
                value={form.password}
                onChange={(e) => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
              />
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="btn btn--primary btn--block" type="submit" disabled={busy} style={{ marginTop: 8 }}>
              {busy ? 'Yoxlanılır…' : 'Daxil ol'}
            </button>
          </form>

          <p className="auth-alt">
            Hesabınız yoxdur? <Link to="/qeydiyyat">Qeydiyyatdan keçin</Link>
          </p>
          <p className="form-note" style={{ textAlign: 'center' }}>
            Giriş JWT ilə qorunur. Şifrə bazada bcrypt hash kimi saxlanılır.
          </p>
        </div>
      </div>
    </div>
  )
}
