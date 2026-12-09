// Sitenin kodda duran sabit bilgileri.
// Marka adı kesinleşince sadece buradaki `name` alanını değiştirmek yeterli.
// Telefon, WhatsApp, minimum sipariş tutarı gibi değişebilen bilgiler
// admin panelindeki "Site Ayarları"nda (src/globals/SiteSettings.ts).

export const site = {
  name: 'İnci Sahne', // GEÇİCİ — marka adı kesinleşince değiştir
  tagline: 'Çocuklar için gösteri kostümleri',
} as const

// Yasal metinlerin adresleri. Sayfalar Gün 8'de (Pages koleksiyonu) oluşturulacak;
// sipariş formundaki onay kutuları ve footer bu adresleri kullanır.
export const legalLinks = {
  preInfo: { label: 'Ön Bilgilendirme Formu', href: '/on-bilgilendirme-formu' },
  contract: { label: 'Mesafeli Satış Sözleşmesi', href: '/mesafeli-satis-sozlesmesi' },
  kvkk: { label: 'KVKK Aydınlatma Metni', href: '/kvkk-aydinlatma-metni' },
} as const
