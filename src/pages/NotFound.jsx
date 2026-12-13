import { Link } from 'react-router-dom'

export default function NotFound() {
  return (
    <section className="notfound container">
      <h1>404</h1>
      <p style={{ color: 'var(--muted)', margin: '12px 0 26px' }}>
        Bu səhifə tapılmadı. Ana səhifəyə qayıdın və səyahətinizi planlaşdırın.
      </p>
      <Link to="/" className="btn btn--primary">
        Ana səhifə
      </Link>
    </section>
  )
}
