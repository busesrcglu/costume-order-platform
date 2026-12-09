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
- [x] **Gün 8** — Yasal sayfalar (taslak), dinamik footer, ETBİS alanı, sitemap/robots, favicon ve OG görseli, mobil Lighthouse ≥ 95, uçtan uca sipariş testi (Playwright)
- [~] **Gün 9** — Yayın hazırlığı: Docker (standalone), Caddy (SSL), migration, yedekleme ve sunucu betikleri, `docs/yayin.md` (VPS gelince kurulacak)
- [~] **Gün 10** — Uçtan uca test siparişin admin'de görünmesine kadar uzatıldı, admin'deki Türkçe çeviri hataları düzeltildi, [panel kılavuzu](docs/panel-kilavuzu.md) ekran görüntüleriyle. Kalan: gerçek telefonda test, arkadaşa eğitim, ilk gerçek ürünler
