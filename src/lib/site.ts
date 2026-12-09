// Sitenin kodda duran sabit bilgileri.
// Marka adı kesinleşince sadece buradaki `name` alanını değiştirmek yeterli.
// Telefon, WhatsApp, minimum sipariş tutarı gibi değişebilen bilgiler
// admin panelindeki "Site Ayarları"nda (src/globals/SiteSettings.ts).

export const site = {
  name: 'İnci Sahne', // GEÇİCİ — marka adı kesinleşince değiştir
  tagline: 'Çocuklar için gösteri kostümleri',
} as const
