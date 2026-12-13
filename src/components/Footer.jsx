import { Link } from 'react-router-dom'
import { Facebook, Instagram, Youtube } from './Icons.jsx'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="footer-grid">
          <div>
            <div className="brand">
              <span className="brand-mark" aria-hidden="true">
                ▲
              </span>
              <span>
                YelpCamp
                <small>Azərbaycan səyahəti</small>
              </span>
            </div>
            <p style={{ fontSize: '0.9rem', maxWidth: 300 }}>
              Azərbaycanın gəzməli yerlərini, turlarını və otellərini bir yerdə toplayan səyahət
              platforması.
            </p>
            <div className="footer-socials" style={{ marginTop: 18 }}>
              <a href="https://instagram.com" target="_blank" rel="noreferrer" aria-label="Instagram">
                <Instagram />
              </a>
              <a href="https://facebook.com" target="_blank" rel="noreferrer" aria-label="Facebook">
                <Facebook />
              </a>
              <a href="https://youtube.com" target="_blank" rel="noreferrer" aria-label="YouTube">
                <Youtube />
              </a>
            </div>
          </div>

          <div className="footer-col">
            <h4>Kəşf et</h4>
            <Link to="/mekanlar">Gəzməli yerlər</Link>
            <Link to="/turlar">Turlar</Link>
            <Link to="/oteller">Otellər</Link>
          </div>

          <div className="footer-col">
            <h4>Şirkət</h4>
            <Link to="/haqqimizda">Haqqımızda</Link>
            <Link to="/elaqe">Əlaqə</Link>
            <Link to="/qeydiyyat">Qeydiyyat</Link>
          </div>

          <div className="footer-col">
            <h4>Əlaqə</h4>
            <a href="tel:+994125550000">+994 12 555 00 00</a>
            <a href="mailto:salam@yelpkamp.az">salam@yelpkamp.az</a>
            <span>Bakı, Nizami küçəsi 42</span>
            <span>B.e. – Ş. 09:00–19:00</span>
          </div>
        </div>

        <div className="footer-bottom">
          <span>© {new Date().getFullYear()} YelpCamp. Bütün hüquqlar qorunur.</span>
          <span>Node.js API və MongoDB ilə işləyir.</span>
        </div>
      </div>
    </footer>
  )
}
