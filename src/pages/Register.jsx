import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext.jsx'
import { Check } from '../components/Icons.jsx'

const initial = {
  fullName: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
}

export default function Register() {
  const { register } = useAuth()
  const navigate = useNavigate()
  const [form, setForm] = useState(initial)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(key) {
    return (e) => setForm({ ...form, [key]: e.target.value })
  }

  async function onSubmit(e) {
    e.preventDefault()
    setError('')

    if (!form.fullName.trim()) return setError('Ad və soyad yazın.')
    if (!form.email.trim()) return setError('E-poçt yazın.')
    if (!/^\+?[0-9\s()-]{7,20}$/.test(form.phone.trim())) {
      return setError('Telefon nömrəsini düzgün yazın (məs. +994 50 123 45 67).')
    }
    if (form.password.length < 6) return setError('Şifrə ən azı 6 simvol olmalıdır.')
    if (form.password !== form.confirmPassword) return setError('Şifrə təkrarı uyğun deyil.')

    setBusy(true)
    try {
      await register(form)
      navigate('/hesab')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-visual">
        <img src="/images/qebele.jpg" alt="Qəbələ dağları" />
        <span className="eyebrow">YelpCamp</span>
        <h2>Səyahətə qoşul</h2>
        <p>Pulsuz hesab yarat və qış səyahətini planlaşdırmağa başla.</p>
        <ul className="checks">
          <li>
            <Check width={16} height={16} /> Sifariş vermək imkanı
          </li>
          <li>
            <Check width={16} height={16} /> Şəxsi səyahət siyahısı
          </li>
          <li>
            <Check width={16} height={16} /> Yeni tur bildirişləri
          </li>
        </ul>
      </div>

      <div className="auth-form-wrap">
        <div className="auth-card">
          <h1>Qeydiyyat</h1>
          <p>Hesab yaratmaq üçün məlumatlarınızı daxil edin.</p>

          <form onSubmit={onSubmit} noValidate>
            <div className="field">
              <label htmlFor="reg-name">Ad, soyad</label>
              <input
                id="reg-name"
                className="input"
                autoComplete="name"
                value={form.fullName}
                onChange={update('fullName')}
                placeholder="Aydın Məmmədov"
              />
            </div>
            <div className="field">
              <label htmlFor="reg-email">E-poçt</label>
              <input
                id="reg-email"
                type="email"
                className="input"
                autoComplete="email"
                value={form.email}
                onChange={update('email')}
                placeholder="aydin@mail.com"
              />
            </div>
            <div className="field">
              <label htmlFor="reg-phone">Telefon nömrəsi</label>
              <input
                id="reg-phone"
                type="tel"
                className="input"
                autoComplete="tel"
                value={form.phone}
                onChange={update('phone')}
                placeholder="+994 50 123 45 67"
              />
            </div>
            <div className="field">
              <label htmlFor="reg-pass">Şifrə</label>
              <input
                id="reg-pass"
                type="password"
                className="input"
                autoComplete="new-password"
                value={form.password}
                onChange={update('password')}
                placeholder="Ən azı 6 simvol"
              />
            </div>
            <div className="field">
              <label htmlFor="reg-pass2">Şifrə təkrarı</label>
              <input
                id="reg-pass2"
                type="password"
                className="input"
                autoComplete="new-password"
                value={form.confirmPassword}
                onChange={update('confirmPassword')}
                placeholder="••••••••"
              />
            </div>

            {error && <div className="form-error">{error}</div>}

            <button className="btn btn--primary btn--block" type="submit" disabled={busy} style={{ marginTop: 8 }}>
              {busy ? 'Yaradılır…' : 'Hesab yarat'}
            </button>
          </form>

          <p className="auth-alt">
            Artıq hesabınız var? <Link to="/giris">Daxil olun</Link>
          </p>
          <p className="form-note" style={{ textAlign: 'center' }}>
            Şifrə bcrypt ilə hash edilir və bazada açıq saxlanılmır.
          </p>
        </div>
      </div>
    </div>
  )
}
