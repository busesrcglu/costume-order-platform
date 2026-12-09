# Yol haritası (Gün 3–10)

Her gün ~3-4 saatlik bir oturum. Bir günü bitirmeden sonrakine geçme; gün sonunda `pnpm build` temiz olmalı.
İş kuralları ve kod kuralları için `CLAUDE.md`'ye bak.

---

## Gün 3 — Sipariş modeli ve sipariş oluşturma

**`src/collections/Orders.ts`** (admin grubu: "Siparişler")

- `orderNo`: benzersiz, `2026-0001` biçiminde. Kayıt oluşturulduktan sonra (afterChange, operation=create)
  yıl + id'den üretilir. Admin'de salt okunur.
- `status` (select): `yeni` (varsayılan), `hazirlaniyor`, `kargoda`, `tamamlandi`, `iptal`.
  Etiketler: Yeni, Hazırlanıyor, Kargoda, Tamamlandı, İptal.
- `customer` (group):
  - `name`: Ad Soyad, zorunlu
  - `phone`: zorunlu, TR cep formatı
  - `email`: isteğe bağlı
  - `institution`: Kurum / okul adı, isteğe bağlı
  - `city`: il, zorunlu
  - `district`: ilçe, zorunlu
  - `address`: zorunlu
  - `note`: isteğe bağlı
- `items` (array, admin'de salt okunur): `product` (relationship), `productTitle`, `productCode`,
  `ageGroup` (relationship), `ageLabel`, `unitPrice`, `quantity` (≥1), `lineTotal`.
  Bu bir **snapshot**: ürün sonradan değişse bile sipariş anındaki değerler kalır.
- `itemCount` (toplam adet), `subtotal`: sunucuda hesaplanır, salt okunur.
- `shipping` (group): `carrier` ve `trackingNo`. Admin'de sadece durum `kargoda` veya `tamamlandi` iken görünür.
  `kargoda` durumuna geçerken `trackingNo` zorunlu.
- `consents` (group, salt okunur): `preInfoAcceptedAt`, `contractAcceptedAt`, `kvkkAcceptedAt` (tarih).
- `adminNote`: sadece yöneticilerin gördüğü iç not.
- Erişim: `read`, `update` ve `delete` sadece yöneticiler. **`create: () => false`**; REST'ten sipariş açılamaz,
  sadece aşağıdaki sunucu aksiyonu açabilir.

**Sipariş oluşturma: Server Action** (`src/app/(frontend)/siparis/actions.ts`)

- Girdiyi zod ile doğrula: müşteri alanları, kalemler (`productId`, `ageGroupId`, `quantity`), onaylar.
- Spam koruması: honeypot alanı dolu ise reddet; form 3 saniyeden kısa sürede gönderildiyse reddet;
  IP başına 10 dakikada en fazla 5 sipariş (bellek içi basit sınır; IP'yi saklama).
- Her kalem için:
  - ürün aktif olmalı,
  - yaş grubu o ürünün `ages` listesinde olmalı,
  - birim fiyat **veritabanından** alınmalı.
- Toplam, Site Ayarları'ndaki `minOrderTotal` değerinden küçükse hata döndür.
- Fiyat sepettekinden farklıysa güncel sepetle birlikte "fiyatlar güncellendi" hatası döndür.
- Siparişi Local API ile `overrideAccess: true` kullanarak oluştur, `orderNo` değerini döndür.
- Bildirim e-postası: `@payloadcms/email-nodemailer` + SMTP (ortam değişkenleri: `SMTP_HOST`, `SMTP_PORT`,
  `SMTP_USER`, `SMTP_PASS`, `SMTP_FROM`). SMTP tanımlı değilse konsola yazar.
  - Alıcı: Site Ayarları'ndaki `orderNotificationEmail`.
  - İçerik **kişisel veri içermez**: sipariş no, toplam adet, tutar ve admin linki.
- Testler (vitest): fiyat hesabı, minimum tutar, geçersiz yaş grubu, pasif ürün.

`.env.example` dosyasına SMTP değişkenlerini ekle.

---

## Gün 4 — Vitrin

- On-demand revalidation: Products, Categories, AgeGroups ve SiteSettings için `afterChange` ve `afterDelete`
  hook'larında `revalidatePath` / `revalidateTag` çağır. Layout'taki `revalidate = 60` kaldırılabilir.
- **Ana sayfa:**
  - kategori kutuları: kapak görseli varsa kullan, yoksa pearl zemin üstüne ad yaz,
  - öne çıkan ürünler,
  - kısa bir "Nasıl sipariş verilir" şeridi (3 adım).
- **`/kategori/[slug]`:**
  - breadcrumb, h1 ve ürün sayısı,
  - yaş filtresi (`?yas=` ile, çoklu seçim),
  - sıralama: Yeni / Fiyat artan / Fiyat azalan,
  - sayfa başına 24 ürün ve sayfalama,
  - sayfanın altında kategori tanıtım yazısı (RichText),
  - `generateMetadata` ve `generateStaticParams`.
- **`/ara?q=`:** ürün adı ve kodu içinde arama. Header'daki arama ikonu bu sayfaya gider.
- Türkçe 404 sayfası.

## Gün 5 — Ürün detay (`/urun/[slug]`)

- **Galeri:**
  - masaüstü: büyük görsel + küçük resimler,
  - mobil: yatay kaydırma (scroll-snap),
  - görseller 2:3.
- **Bilgi alanı:** ad, ürün kodu, fiyat, hazırlanma süresi (boşsa Site Ayarları'ndaki varsayılan),
  set içeriği listesi (`includes` satırları), açıklama.
- **Yaş × adet tablosu** (client component): her yaş grubu bir satır, satırda `− [ 0 ] +` ve elle sayı girişi.
  Altında canlı toplam adet ve tutar. "Sepete ekle" düğmesi adedi > 0 olan her yaşı ayrı satır olarak ekler,
  sonra "Sepete eklendi · Sepete git" bildirimi gösterir.
- Ürün için JSON-LD (Product, Offer, `priceCurrency: TRY`) ve `generateMetadata` (OG görseli: kapak).
- Benzer ürünler: aynı kategoriden 4 ürün.

## Gün 6 — Sepet ve sipariş formu

- **Sepet:** Zustand + `persist`, localStorage anahtarı `sepet-v1`.
  - Kalem alanları: `productId`, `slug`, `title`, `code`, `image`, `ageGroupId`, `ageLabel`, `unitPrice`, `quantity`.
  - Header'daki sepet ikonunda adet rozeti (client component, hydration'a dikkat).
- **`/sepet`:**
  - kalemler ürüne göre gruplu, adet değiştirme ve silme,
  - ara toplam,
  - minimum tutar ilerleme çubuğu: "5.000 TL'ye 1.250 TL kaldı",
  - tutar sınırın altındayken "Siparişi tamamla" pasif.
- **`/siparis`:**
  - form alanları Orders > customer ile aynı,
  - onay kutuları: ön bilgilendirme formu ve mesafeli satış sözleşmesi (linkli), KVKK aydınlatma metni,
  - honeypot alanı ve form açılış zamanı,
  - Gün 3'teki Server Action'ı çağırır.
- **Başarı:** sepeti temizle → `/siparis/tesekkurler?no=2026-0001` sayfası.
  Mesaj: "Siparişiniz alındı, en kısa sürede sizi arayacağız." Sipariş numarası da gösterilir.

## Gün 7 — Admin kolaylıkları

- **Sipariş listesi:**
  - kolonlar: sipariş no, kurum/müşteri, toplam adet, tutar (TL biçimli), renkli durum rozeti, tarih,
  - varsayılan sıralama yeniden eskiye, duruma göre filtre.
- **Sipariş detayı:**
  - kalemler okunaklı bir tablo olarak (özel UI bileşeni),
  - "WhatsApp'tan yaz" butonu: `wa.me/90...` + hazır mesaj ("Merhaba, {orderNo} numaralı siparişiniz hakkında..."),
  - "Ara" butonu (`tel:` linki).
- **Yazdırılabilir sipariş özeti** (atölye için): yöneticiye özel bir route ve print CSS.
- Navigasyonda "Yeni" sipariş sayısı rozeti.
- Ürün listesinde fiyat TL biçiminde, "Sitede göster" kolonu ✓/– olarak.
- Ürün listesine kapak görseli kolonu.

## Gün 8 — Yasal sayfalar, SEO, mobil cilalama

- **`Pages` koleksiyonu** (başlık, slug, RichText) şu sayfalar için:
  - Hakkımızda, İletişim, SSS, Sipariş Nasıl Verilir,
  - Mesafeli Satış Sözleşmesi, Ön Bilgilendirme Formu, KVKK Aydınlatma Metni, Çerez Politikası, İade ve Cayma.
  - Metinleri arkadaşının avukatı verecek; şimdilik taslak.
- Footer linklerini bu sayfalara bağla. İletişim bilgileri Site Ayarları'ndan gelsin.
- ETBİS karekodu footer'a eklenecek (görsel Site Ayarları'ndan).
- `sitemap.ts`, `robots.ts`, varsayılan OG görseli, favicon.
- Çerez: sadece sepet için localStorage kullanıldığı ve izleme olmadığı için banner gerekmiyor;
  Çerez Politikası sayfasında bunu açıkla.
- Mobilde Lighthouse kontrolü: performans ve erişilebilirlik ≥ 90.

## Gün 9 — Yayın

- **Sunucu:** Türkiye lokasyonlu VPS (Ubuntu 24.04, 4 GB RAM).
  Domain ve VPS arkadaşının şirketi adına alınacak; Buse'ye erişim verilecek.
- `next.config.ts` içinde `output: 'standalone'`. Dockerfile pnpm ile.
- **`docker-compose.prod.yml`:** app + postgres + caddy (otomatik SSL).
  Volume'lar: `pgdata`, `media`, `caddy_data`.
- **Migration'a geçiş:**
  - `pnpm payload migrate:create ilk`,
  - container açılırken `payload migrate` çalışsın,
  - postgres adapter'da `push: false`.
- Ortam değişkenleri sunucuda `.env.production` dosyasında tutulur; git'e girmez.
- **Gece yedeği (cron):** `pg_dump` + media tar, 7 gün saklama, sunucu dışına kopya.
- **Sunucu güvenliği:** ufw (22, 80, 443), SSH sadece anahtarla, otomatik güvenlik güncellemeleri.
- **Deploy:** `git pull && docker compose -f docker-compose.prod.yml up -d --build`
  (betik veya GitHub Actions + SSH).

## Gün 10 — Test ve teslim

- **Playwright e2e:**
  - ürün → yaş/adet → sepet → minimum tutar kontrolü → sipariş formu → teşekkür sayfası → siparişin admin'de görünmesi.
- Gerçek telefonda test (iOS Safari + Android Chrome).
- Arkadaşına 1 saatlik panel eğitimi: ürün ekleme, fotoğraf yükleme, sipariş durumunu güncelleme.
  Kısa bir "Panel kullanım kılavuzu" sayfası hazırla.
- İlk gerçek ürünler girilir; `seed:reset` artık **çalıştırılmaz**.

---

## Sonraya kalanlar (bekleyen kararlar)

- Renk seçeneği (açık soru).
- Kargo ücreti / ücretsiz kargo sınırı (kargo firması belli olunca).
- Online ödeme (iyzico / PayTR), ileride istenirse.
- Marka adı kesinleşince: `src/lib/site.ts`, logo ve favicon.
