import type { CollectionConfig } from 'payload'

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
    defaultColumns: ['name', 'email'],
    group: 'Ayarlar',
  },
  auth: true,
  fields: [
    // E-posta ve şifre alanlarını Payload otomatik ekliyor
    {
      name: 'name',
      label: 'Ad Soyad',
      type: 'text',
      required: true,
    },
  ],
}
