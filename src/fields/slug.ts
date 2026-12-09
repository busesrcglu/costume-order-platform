import type { Field } from 'payload'

import { slugify } from '@/lib/slugify'

/**
 * URL'de kullanılan kısa ad (ör. /kategori/masal-kahramanlari).
 * Boş bırakılırsa kayıt oluşturulurken otomatik üretilir; sonradan ad değişse bile
 * link bozulmasın diye kendiliğinden değişmez (istenirse elle düzenlenebilir).
 */
export function slugField(fromFields: string[]): Field {
  return {
    name: 'slug',
    label: 'URL adı',
    type: 'text',
    unique: true,
    index: true,
    admin: {
      position: 'sidebar',
      description: 'Boş bırakırsan otomatik oluşur. Sonradan değiştirirsen eski link çalışmaz.',
    },
    hooks: {
      beforeValidate: [
        ({ value, data }) => {
          if (typeof value === 'string' && value.trim()) return slugify(value)
          const source = fromFields
            .map((f) => data?.[f])
            .filter(Boolean)
            .join(' ')
          return source ? slugify(source) : value
        },
      ],
    },
  }
}
