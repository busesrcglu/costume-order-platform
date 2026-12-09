import type { CollectionConfig } from 'payload'
import { rowActionsField } from '@/fields/rowActions'

// Admin paneline giriş yapan kullanıcılar (sen ve arkadaşın).
// Müşteriler üye olmuyor; bu koleksiyon sadece yöneticiler için.
export const Users: CollectionConfig = {
  slug: 'users',
  labels: {
    singular: 'Yönetici',
    plural: 'Yöneticiler',
  },
  admin: {
    useAsTitle: 'name',
    defaultColumns: ['name', 'email', 'rowActions'],
    group: 'Ayarlar',
  },
  auth: true,
  fields: [
    rowActionsField(),
    // E-posta ve şifre alanlarını Payload otomatik ekliyor
    {
      name: 'name',
      label: 'Ad Soyad',
      type: 'text',
      required: true,
    },
  ],
}
