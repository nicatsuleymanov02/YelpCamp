import { Link } from 'react-router-dom'
import { ArrowRight, Check, Compass, Heart, Shield, Users } from '../components/Icons.jsx'

const values = [
  {
    icon: <Compass />,
    title: 'Yerli təcrübə',
    text: 'Hər marşrutu özümüz gəzmişik. Məkan haqqında yazdığımız hər məlumat yerli bələdçilərin təcrübəsinə əsaslanır.',
  },
  {
    icon: <Shield />,
    title: 'Etibarlı tərəfdaşlar',
    text: 'Otellər və nəqliyyat şirkətləri ilə uzunmüddətli əməkdaşlıq edirik. Müştəri məmnuniyyəti bizim üçün ölçüdür.',
  },
  {
    icon: <Heart />,
    title: 'Regional inkişaf',
    text: 'Turizmin Bakıdan kənara çıxmasını istəyirik. Kiçik kəndlərdə qonaq evləri və yerli sənətkarları dəstəkləyirik.',
  },
]

export default function About() {
  return (
    <>
      <section className="page-head">
        <div className="container">
          <div className="crumbs">
            <Link to="/">Ana səhifə</Link> <span>/</span> <span>Haqqımızda</span>
          </div>
          <h1>Haqqımızda</h1>
          <p>
            YelpCamp — Azərbaycanı yerli gözlə görmək istəyənlər üçün qurulmuş müasir turizm
            platforması.
          </p>
        </div>
      </section>

      <section className="section">
        <div className="container">
          <div className="about-split">
            <div>
              <span className="eyebrow">Layihə</span>
              <h2 style={{ fontSize: 'clamp(1.8rem, 3.4vw, 2.6rem)', margin: '14px 0 18px' }}>
                Bir ideyadan böyüyən səyahət platforması
              </h2>
              <p>
                YelpCamp 2024-cü ildə Bakıda kiçik bir komanda tərəfindən başladı. Məqsəd sadə idi:
                Azərbaycanın gözəl yerlərini bir yerdə göstərmək və planlaşdırmanı asanlaşdırmaq.
              </p>
              <p>
                Bu gün platformada 19 rayon və şəhər, qış tur paketləri və yoxlanılmış otellər var.
                Hər məkan üçün ayrı səhifə, fotoqalereya, yerləşmə məlumatı və tur təklifləri hazırlanır.
                Qışda qarlı yollar və bağlı keçidlər barədə məlumatı da əlavə edirik.
              </p>
              <p>
                Saytda istifadəçi hesabları, onlayn rezervasiya və kartla ödəniş var. Demo ödəniş
                rejimində real pul çıxmır; kart nömrəsi saxlanmır, yalnız son 4 rəqəm qeyd olunur.
              </p>

              <div className="numbers">
                <div>
                  <strong>19</strong>
                  <span>Rayon və şəhər</span>
                </div>
                <div>
                  <strong>15</strong>
                  <span>Qış turu</span>
                </div>
                <div>
                  <strong>9 000+</strong>
                  <span>Səyahətçi</span>
                </div>
              </div>
            </div>
                            <img src="/images/about.jpg" alt="Qışda Qafqaz dağlarında yürüş edən qrup" loading="lazy" />
          </div>
        </div>
      </section>

      <section className="section section--white">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Dəyərlərimiz</span>
              <h2 className="h2">Nəyə əhəmiyyət veririk</h2>
            </div>
          </div>
          <div className="features">
            {values.map((v) => (
              <div className="feature" key={v.title}>
                <div className="feature-icon">{v.icon}</div>
                <h3>{v.title}</h3>
                <p>{v.text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="section section--forest">
        <div className="container">
          <div className="section-head">
            <div>
              <span className="eyebrow">Komanda</span>
              <h2 className="h2">Kiçik komanda, böyük həvəs</h2>
              <p className="lede">
                Bələdçilər, səyahət planlayıcıları və dizaynerlər. Hamısı Azərbaycanın bölgələrini
                yaxşı tanıyır.
              </p>
            </div>
            <Link to="/elaqe" className="link-arrow">
              Bizimlə əlaqə <ArrowRight width={16} height={16} />
            </Link>
          </div>
          <ul className="highlight-list" style={{ gridTemplateColumns: 'repeat(2, 1fr)' }}>
            {[
                              'Bakı, Şəki, Qəbələ və Qubada yerli bələdçilər',
                'Qış yolları üçün təcrübəli sürücülər',
                'Hər turda maksimum 18 nəfərlik kiçik qruplar',
              '24 saat ərzində rezervasiya təsdiqi',
              'Uşaq və ailə üçün uyğun proqramlar',
            ].map((t) => (
              <li key={t} style={{ background: 'rgba(255,255,255,0.06)', borderColor: 'rgba(255,255,255,0.14)', color: '#fff' }}>
                <Check width={16} height={16} /> {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      <section className="section section--tight">
        <div className="container">
          <div className="cta">
                          <img src="/images/seki.jpg" alt="Qarda Şəki Xan Sarayı" loading="lazy" />
            <div>
              <h2>Səyahətinə birlikdə başlayaq</h2>
              <p>Suallarınız var? Komandamız sizə ən uyğun marşrutu seçməyə kömək edəcək.</p>
            </div>
            <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap' }}>
              <Link to="/elaqe" className="btn btn--gold">
                <Users width={16} height={16} /> Əlaqə saxla
              </Link>
              <Link to="/qeydiyyat" className="btn btn--ghost">
                Qeydiyyatdan keç
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
