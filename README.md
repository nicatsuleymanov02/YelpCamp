# YelpCamp — Qışda Azərbaycan

Azərbaycanın qış turizmi üçün demo platforma. İstifadəçi məkanları, turları və otelləri
axtarır, rezervasiya edir və kartla ödəniş edir. Admin panelində sifarişlər, istifadəçilər
və məzmun idarə olunur.

## Xüsusiyyətlər

- **19 məkan** — hər məkan üçün ayrı şəkil, 2 şəkilli qalereya, xəritə, reytinq və rəylər
- **15 tur** və **12 otel** — filtr, axtarış, sıralama
- **Rezervasiya** — tur və otel üçün ayrı formalar, qiymət serverdə hesablanır
- **Kartla ödəniş (demo)** — kart nömrəsi, tarix və CVV yoxlanılır; bazada yalnız marka və son 4 rəqəm saxlanılır
- **Hesab** — sifarişlər, sevimlilər, profil, bildirişlər
- **Admin panel** — sifariş statusu, istifadəçi rolları, məzmun idarəsi
- **Autentifikasiya** — JWT, rol əsaslı icazə (müştəri / admin)
- **Responsiv dizayn** — mobil və masaüstü

## Texnologiyalar

| Qat | Alət |
| --- | --- |
| Frontend | React 18, Vite, React Router |
| Backend | Node/Express, MongoDB (Mongoose) |
| Autentifikasiya | JWT, bcrypt |
| Runtime | Bun |
| Stil | Tək CSS faylı (`src/styles/global.css`) |

## Quraşdırma

Tələblər: [Bun](https://bun.sh) və MongoDB (Atlas və ya lokal).

```bash
# 1. Asılılıqlar
bun install
cd server && bun install && cd ..

# 2. Server konfiqurasiyası
cp server/.env.example server/.env
# server/.env faylında JWT_SECRET dəyərini dəyişin.
# MONGODB_URI boş qalsa, lokal MongoDB avtomatik başladılır (demo məlumat üçün əlverişli).

# 3. Demo məlumat (bir dəfə)
bun run seed

# 4. İki terminalda işə salın
bun run server   # API → http://127.0.0.1:4000
bun run dev      # Sayt → http://127.0.0.1:5173
```

## Demo hesablar

| Rol | E-poçt | Şifrə |
| --- | --- | --- |
| Admin | `admin@yelpkamp.az` | `Admin123!` |
| Müştəri | `musteri@yelpkamp.az` | `Musteri123!` |

## Kart ödənişi

Ödəniş **demodur** — real bank əməliyyatı yoxdur, pul çıxmır.

- Test kartı: `4242 4242 4242 4242`, tarix `12/30`, CVV `123`
- Yoxlama: Luhn alqoritmi, 13–19 rəqəm, son istifadə tarixi, 3–4 rəqəmli CVV
- Tam kart nömrəsi və CVV heç yerdə saxlanmır
- Qaydalar bir yerdədir: `shared/card.js` (həm sayt, həm server işlədir)

Real ödəniş üçün bank ekvayrinqi və ya Stripe/PAY10 kimi provayder lazımdır. O zaman
kart məlumatı provayderin öz səhifəsində daxil edilir.

## Layihə strukturu

```
├─ src/                 # React tətbiqi
│  ├─ components/       # Kartlar, formalar, navbar, footer
│  ├─ context/          # Auth, məlumat, sevimlilər, bildirişlər
│  ├─ data/             # Məkan, tur və otel demo məlumatı
│  ├─ lib/              # API çağırışları, qiymət, köməkçi funksiyalar
│  ├─ pages/            # Səhifələr (Ana, Turlar, Otellər, Hesab, Admin…)
│  └─ styles/           # Qlobal CSS
├─ server/              # Express API
│  ├─ config/           # Baza bağlantısı
│  ├─ controllers/      # Biznes məntiqi
│  ├─ middleware/       # Auth, xəta, validasiya
│  ├─ models/           # Mongoose sxemləri
│  ├─ routes/           # API marşrutları
│  └─ seed.js           # Demo məlumat
├─ shared/card.js       # Ortaq kart yoxlaması
└─ public/images/       # Şəkillər (məkan, tur, otel)
```

## Əsas API marşrutları

```
POST   /api/auth/register        Qeydiyyat
POST   /api/auth/login           Giriş
GET    /api/destinations         Məkanlar
GET    /api/tours                Turlar
GET    /api/hotels               Otellər
POST   /api/bookings             Rezervasiya (+ kart ödənişi)
GET    /api/bookings/my          Öz sifarişlərim
PATCH  /api/bookings/:id/status  Status dəyişmə (admin)
GET    /api/favorites            Sevimlilər
GET    /api/notifications        Bildirişlər
```

## Scriptlər

| Əmr | Nə edir |
| --- | --- |
| `bun run dev` | Saytı işə salır (Vite) |
| `bun run server` | API-ni işə salır |
| `bun run server:dev` | API-ni dəyişiklikləri izləyərək işə salır |
| `bun run seed` | Demo məlumatı bazaya yazır |
| `bun run build` | Saytı `dist/` qovluğuna yığır |
| `bun run preview` | Yığılmış sayta baxış |

## Şəkillər

Bütün şəkillər layihənin içindədir (`public/images/`). Heç bir şəkil təkrarlanmır.
Otellər demo olduğu üçün onların fotoları illüstrasiyadır, həmin otelin gerçək fotosu deyil.
Canlı layihə üçün öz fotoqrafınızın şəkillərini və ya lisenziyalı foto bankını istifadə edin.

## Lisenziya

Demo layihədir. İstifadə və dəyişiklik üçün müəllifə müraciət edin.
