# Costume Order Platform

**English** · [Türkçe](#gösteri-kostümleri-sitesi)

A catalog and **bulk order request** site for a small business that sews children's performance
costumes. Most customers are schools and kindergartens ordering for a whole class, so the core
interaction is "this costume × these age groups × these quantities", not a classic one-item cart.

Built as a volunteer project for a real business; it is in the final pre-launch stage.
The UI and admin panel are in Turkish, since that is who uses them.

**Stack:** Next.js 16 (App Router, React 19) · Payload CMS 3 (embedded in the same Next app) ·
PostgreSQL 16 · Tailwind CSS 4 · TypeScript · Zustand · Zod · Vitest · Playwright ·
Docker + Caddy

| Category page (desktop) | Age × quantity (mobile) | Cart (mobile) | Checkout (mobile) |
|---|---|---|---|
| ![Category page](docs/screenshots/desktop-category.png) | ![Age and quantity table](docs/screenshots/mobile-age-quantity.png) | ![Cart](docs/screenshots/mobile-cart.png) | ![Checkout form](docs/screenshots/mobile-checkout.png) |

| Admin: orders with status filters | Admin: order detail with call / WhatsApp / workshop print |
|---|---|
| ![Order list](docs/panel-kilavuzu/02-siparisler.png) | ![Order detail](docs/panel-kilavuzu/03-siparis-detay.png) |

*Product images are generated placeholders; all customer data in the screenshots is test data.*

## What it does

- **Storefront:** dynamic categories, age filter, sorting and pagination driven by the URL
  (shareable links), Turkish-aware search, product pages with a gallery and an
  age-group × quantity table, JSON-LD, sitemap and Open Graph images.
- **Order requests, no online payment:** the customer submits a request with a minimum cart total
  (5,000 TL, editable in the admin). The owner calls the customer and takes payment offline.
- **Legal pages written for this flow:** pre-contract information, distance sales contract,
  returns, privacy notice (KVKK) and a privacy/cookie policy, all describing how this business
  actually works (contract formed on phone confirmation, made-to-order goods, no tracking
  cookies). Consent timestamps are stored on each order.
- **Admin panel for a non-technical owner:** color-coded status badges and one-click status
  filters, a "new orders" counter in the menu, an order table with totals, tap-to-call and
  WhatsApp buttons (`wa.me` deep link with a prefilled message), and a printable workshop sheet
  (sizes and quantities, no prices). Every field has a plain-language description.

## Engineering decisions

- **The server is the source of truth for money.** Prices and totals are recomputed from the
  database on every order; the price the browser sends is only used to tell the customer
  "this price has changed". The minimum total is enforced in the UI *and* on the server.
- **Order lines are snapshots.** Product name, code, age label and unit price are copied into the
  order, so editing or hiding a product later never changes an old order.
- **Validation and pricing are pure functions** (`src/lib/order.ts`, `src/lib/cartItems.ts`,
  `src/lib/catalog.ts`) with no database access, which keeps them fast to unit test. Shared limits
  (`src/lib/limits.ts`) are imported by both the client cart and the server schema.
- **Privacy by default (Turkish KVKK):** customer data never leaves the Turkish server. No
  third-party fonts, analytics, captcha or Gravatar. The admin notification email contains only
  the order number, item count and total; the details stay in the panel.
- **Spam protection without third parties:** a honeypot field, a minimum fill time and a per-IP
  rate limit (5 orders / 10 minutes). Behind Caddy the client IP cannot be spoofed with
  `X-Forwarded-For`.
- **Turkish-aware search:** Postgres lowercases `I` to `i`, not `ı`, so "KIRMIZI" did not match
  "Kırmızı". Search lowercases with Turkish rules and also matches the ASCII slug, so
  "kirmizi" typed on a phone keyboard finds it too.
- **Instant cache updates:** pages are statically rendered; saving anything in the admin
  revalidates the site through Payload hooks, so the owner sees changes immediately with no
  time-based revalidation.
- **Hydration-safe cart:** the Zustand store persists to `localStorage` with `skipHydration` and
  rehydrates after mount, so server and client render the same HTML. The cart also syncs between
  tabs.
- **Schema changes only through migrations** (`push: false`), applied automatically by the deploy
  script.

## Quality

- **Lighthouse (mobile):** performance 95–99, accessibility 100, best practices 100. Two issues
  found along the way were fixed: a layout shift on the checkout page (CLS 0.153 → 0.001) and the
  heading order on category pages.
- **Tests:** 58 unit and integration tests (Vitest) cover validation, pricing, cart merging,
  catalog URLs, phone formatting and order creation against a real database. Playwright runs the
  full flow on an iPhone-sized viewport: product → age quantities → cart → form errors →
  order → thank-you page → the order appearing in the admin (filters, contact buttons, print
  sheet). The test deletes the order and the temporary admin it creates.

## Deployment

A single Docker Compose stack on a Turkish VPS: the Next.js **standalone** build, PostgreSQL and
Caddy (automatic HTTPS, security headers). The repo includes:

- server hardening (`scripts/server-setup.sh`: firewall, SSH keys only, unattended upgrades)
- an idempotent deploy script (`scripts/deploy.sh`: database → migrations → build → start)
- nightly backups (`scripts/backup.sh`: `pg_dump` + uploaded media, 7-day retention, optional
  off-site copy)

Secrets live only in `.env.production` on the server and are passed to the build as a Docker
secret, never baked into the image. Step-by-step guide: [docs/yayin.md](docs/yayin.md).

## Running locally

```bash
docker compose up -d          # PostgreSQL on port 5433
cp .env.example .env          # set PAYLOAD_SECRET (openssl rand -hex 32)
pnpm install
pnpm payload migrate          # create the tables
pnpm seed && pnpm seed:pages  # sample products and pages
pnpm dev                      # http://localhost:3000, admin at /admin
```

```bash
pnpm test:int                                        # Vitest
npx playwright test tests/e2e/checkout.e2e.spec.ts   # end-to-end order flow
```

Requires Node.js 22+ and pnpm.

---

# Gösteri Kostümleri Sitesi

Çocuk gösteri kostümleri için katalog + sipariş talebi sitesi.
Ödeme sitede alınmaz: müşteri sepeti doldurur (en az 5.000 TL), sipariş talebi admin paneline düşer.

**Teknoloji:** Next.js 16 · Payload CMS 3 · PostgreSQL 16 · Tailwind CSS 4 · TypeScript

---

## Gereksinimler

- **Node.js 22.23.5 veya üstü** (`node -v` ile kontrol et)
- **pnpm** → yoksa: `corepack enable` (Node ile birlikte gelir)
- **Docker Desktop** (sadece yerel veritabanı için)

## İlk kurulum

```bash
# 1. Veritabanını başlat
docker compose up -d

# 2. Ortam değişkenlerini hazırla
cp .env.example .env
#    .env içindeki PAYLOAD_SECRET'ı rastgele bir değerle değiştir:
#    openssl rand -hex 32

# 3. Paketleri kur
pnpm install

# 4. Geliştirme sunucusunu başlat
pnpm dev
```

- Site: http://localhost:3000
- Admin paneli: http://localhost:3000/admin → ilk açılışta yönetici hesabını oluşturur

Örnek verilerle (8 ürün, 6 kategori, yaş grupları) başlamak için, `pnpm dev` açıkken başka bir terminalde:

```bash
pnpm payload migrate   # boş veritabanında tabloları oluşturur (ilk kurulumda bir kez)
pnpm seed              # veritabanı boşsa örnek verileri ekler
pnpm seed:pages        # taslak sabit sayfaları ekler (var olana dokunmaz)
pnpm seed:reset        # örnek verileri silip baştan ekler (gerçek ürün girildikten sonra KULLANMA)
```

Veritabanı şeması migration dosyalarıyla yönetilir (`src/migrations`). Bir koleksiyonu değiştirince
`pnpm payload migrate:create <kisa-ad>` ve `pnpm payload migrate` çalıştır, oluşan dosyayı commit'le.

Yayına alma (VPS, Docker, SSL, yedekleme): [docs/yayin.md](docs/yayin.md)

Panel kullanım kılavuzu (siteyi yönetecek kişi için): [docs/panel-kilavuzu.md](docs/panel-kilavuzu.md)

## Sık kullanılan komutlar

| Komut | Ne yapar |
|---|---|
| `pnpm dev` | Geliştirme sunucusu |
| `pnpm build` | Production derlemesi (hata kontrolü için de iyi) |
| `pnpm generate:types` | Koleksiyon değişince `payload-types.ts` dosyasını yeniler |
| `pnpm generate:importmap` | Admin paneline özel bileşen eklenince çalıştırılır |
| `pnpm seed` | Boş veritabanına örnek veri ekler |
| `docker compose down` | Veritabanını durdurur (veriler kalır) |
| `docker compose down -v` | Veritabanını **tüm verilerle birlikte** siler |

## Klasör yapısı

```
src/
├── app/
│   ├── (frontend)/        # Müşterinin gördüğü site
│   │   ├── layout.tsx     # Duyuru şeridi + üst menü + alt bilgi
│   │   ├── page.tsx       # Ana sayfa (şimdilik tasarım önizlemesi)
│   │   └── globals.css    # Tailwind + tasarım tokenları (renkler, font)
│   └── (payload)/         # Admin paneli (Payload otomatik yönetir, dokunma)
├── access/                # Kim neyi görebilir / değiştirebilir
├── collections/           # Veritabanı modelleri
│   ├── Products.ts        # Ürünler (kod, fiyat, yaşlar, kategoriler, fotoğraflar)
│   ├── Categories.ts      # Kategoriler (menü sırası, tanıtım yazısı)
│   ├── AgeGroups.ts       # Yaş grupları ("3-4 Yaş" ...)
│   ├── Media.ts           # Görseller (otomatik WebP + 3 boyut)
│   └── Users.ts           # Yöneticiler
├── globals/
│   └── SiteSettings.ts    # Site Ayarları (min. tutar, iletişim, duyuru)
├── fields/slug.ts         # Türkçe karakterli otomatik URL adı
├── components/            # Header, Footer, ProductCard, Logo, AnnouncementBar
├── lib/
│   ├── payload.ts         # Sitenin veritabanı sorguları
│   ├── site.ts            # Marka adı (kodda sabit)
│   ├── format.ts          # Fiyat biçimi (1.250,00 TL)
│   ├── ages.ts            # Yaş özeti ("3-10 yaş")
│   └── slugify.ts         # "Masal Kahramanları" -> "masal-kahramanlari"
├── seed/seed.ts           # Örnek veri yükleyici
└── payload.config.ts      # Payload ayarları (Türkçe admin, veritabanı)
```

## Veri modeli

- **Ürün:** ad, ürün kodu (benzersiz), fotoğraflar (ilki kapak), **tek fiyat** (yaşa göre değişmez),
  hazırlanma süresi, yaş grupları, kategoriler (birden fazla olabilir), açıklama, set içeriği,
  "Sitede göster" ve "Ana sayfada öne çıkar" işaretleri.
- **Kategori:** ad, kapak görseli, tanıtım yazısı (SEO), menü sırası, "Üst menüde göster".
- **Yaş grubu:** etiket ("3-4 Yaş") ve sıra. Tüm ürünlerde aynı yazımla seçilir, filtrelemeye uygun.
- **Site Ayarları:** minimum sipariş tutarı, varsayılan hazırlanma süresi, sipariş bildirim e-postası,
  telefon/WhatsApp/e-posta/adres/Instagram, duyuru şeridi metni.

Erişim: ziyaretçiler sadece "Sitede göster" işaretli ürünleri görür; ekleme/düzenleme/silme
sadece giriş yapmış yöneticilere açık. Bildirim e-postası sitede/API'de görünmez.

## Tasarım

Referans: sade beyaz zemin, tek yumuşak vurgu rengi, yuvarlak hatlı **Nunito** yazı tipi,
dikey (2:3) ürün fotoğrafları, masaüstünde 4, mobilde 2 sütunlu ürün ızgarası.

Renkler `src/app/(frontend)/globals.css` içindeki `@theme` bloğunda:

| Token | Renk | Kullanım |
|---|---|---|
| `ink` | `#1f1b19` | Ana yazı |
| `muted` | `#6b6460` | İkincil yazı |
| `line` | `#e8e2dc` | Çizgiler |
| `pearl` | `#f8f5f1` | Görsel arka planı, yumuşak yüzeyler |
| `blush` | `#f4e4e6` | Duyuru şeridi, rozetler (sadece koyu yazıyla) |
| `rose` | `#a3596a` | Vurgu: buton, link, logo |

Yazı tipi Google Fonts'tan değil, `@fontsource-variable/nunito` paketinden geliyor
(site dışarıya istek atmıyor, KVKK açısından da daha temiz).

## İlerleme

- [x] **Gün 1** — Kurulum, Türkçe admin, tasarım temeli (renkler, font, header, footer, ürün kartı)
- [x] **Gün 2** — Veri modeli: kategoriler, ürünler, yaş grupları, Site Ayarları, örnek veri; menü ve ana sayfa veritabanından
- [x] **Gün 3** — Sipariş modeli + sipariş oluşturma (fiyat kontrolü, 5.000 TL alt sınırı, spam koruması, e-posta)
- [x] **Gün 4** — Vitrin: ana sayfa, kategori sayfası (yaş filtresi, sıralama, sayfalama), arama, 404, anında önbellek yenileme
- [x] **Gün 5** — Ürün detay: galeri, yaş × adet tablosu, sepete ekleme, JSON-LD, benzer ürünler
- [x] **Gün 6** — Sepet + sipariş formu + teşekkür sayfası, header'da sepet rozeti
- [x] **Gün 7** — Admin kolaylıkları: sipariş listesi, WhatsApp butonu, yazdırma, telefon numarası biçimlendirme
- [x] **Gün 8** — Sabit ve yasal sayfalar (taslak), dinamik footer, ETBİS alanı, sitemap/robots, favicon ve OG görseli, mobil Lighthouse ≥ 95, uçtan uca sipariş testi (Playwright)
- [~] **Gün 9** — Yayın hazırlığı: Docker (standalone), Caddy (SSL), migration, yedekleme ve sunucu betikleri, `docs/yayin.md` (VPS gelince kurulacak)
- [~] **Gün 10** — Uçtan uca test siparişin admin'de görünmesine kadar uzatıldı, admin'deki Türkçe çeviri hataları düzeltildi, [panel kılavuzu](docs/panel-kilavuzu.md) ekran görüntüleriyle. Kalan: gerçek telefonda test, arkadaşa eğitim, ilk gerçek ürünler
