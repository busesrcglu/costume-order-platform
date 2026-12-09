import type { CollectionConfig } from 'payload'
import { rowActionsField } from '@/fields/rowActions'

// Ürün ve kategori görselleri.
// Referans tasarımdaki gibi ürün fotoğrafları dikey (2:3) gösterilecek.
// Yüklenen her görselden otomatik olarak WebP formatında küçük boyutlar üretilir.
export const Media: CollectionConfig = {
  slug: 'media',
  labels: {
    singular: 'Görsel',
    plural: 'Görseller',
  },
  admin: {
    defaultColumns: ['filename', 'alt', 'updatedAt', 'rowActions'],
    group: 'Ürünler',
  },
  access: {
    read: () => true,
  },
  fields: [
    rowActionsField(),
    {
      name: 'alt',
      label: 'Açıklama (alt metin)',
      type: 'text',
      required: true,
      admin: {
        description:
          'Görselde ne olduğunu kısaca yaz. Örn: "Kırmızı tütü etekli 23 Nisan kostümü". Google ve ekran okuyucular için.',
      },
    },
  ],
  upload: {
    // Yüklenen dosyaların klasörü. Yayında Docker volume'u (MEDIA_DIR=/app/media), yerelde proje kökündeki media/
    staticDir: process.env.MEDIA_DIR || 'media',
    mimeTypes: ['image/jpeg', 'image/png', 'image/webp'],
    // Orijinal görsel en fazla 2000px genişliğe küçültülüp WebP'ye çevrilir
    resizeOptions: { width: 2000, withoutEnlargement: true },
    formatOptions: { format: 'webp', options: { quality: 82 } },
    // Admin panelinde odak noktası seçilebilir; kırpma ona göre yapılır
    focalPoint: true,
    imageSizes: [
      {
        name: 'thumbnail',
        width: 300,
        height: 450,
        formatOptions: { format: 'webp', options: { quality: 78 } },
      },
      {
        name: 'card',
        width: 600,
        height: 900,
        formatOptions: { format: 'webp', options: { quality: 80 } },
      },
      {
        name: 'large',
        width: 1200,
        height: 1800,
        formatOptions: { format: 'webp', options: { quality: 82 } },
      },
    ],
    adminThumbnail: 'thumbnail',
  },
}
