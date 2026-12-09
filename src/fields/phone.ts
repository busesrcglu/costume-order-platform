import type { TextField } from 'payload'

import { normalizeTrPhone, toWhatsappNumber } from '@/lib/phone'

/**
 * Admin'deki telefon alanları: yazarken "0532 123 45 67" biçiminde görünür,
 * veritabanına sadece rakamlar yazılır.
 *
 * - `tr`: "05321234567" (sipariş telefonu, iletişim telefonu)
 * - `whatsapp`: "905321234567" (wa.me linki için ülke kodlu)
 */
export function phoneAdmin(kind: 'tr' | 'whatsapp' = 'tr'): Pick<TextField, 'hooks'> & {
  admin: NonNullable<TextField['admin']>
} {
  return {
    hooks: {
      beforeValidate: [
        ({ value }) => {
          if (typeof value !== 'string' || value.trim() === '') return value
          if (kind === 'whatsapp') return toWhatsappNumber(value) ?? value
          return normalizeTrPhone(value)
        },
      ],
    },
    admin: {
      components: { Field: '/components/admin/PhoneField#PhoneField' },
    },
  }
}
