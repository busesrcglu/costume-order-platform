import type { GlobalConfig } from 'payload'

import { anyone, authenticated, authenticatedField } from '@/access'
import { revalidateGlobalAfterChange } from '@/hooks/revalidateSite'

// Arkadaşının kod yazmadan değiştirebileceği site bilgileri.
export const SiteSettings: GlobalConfig = {
  slug: 'site-settings',
  label: 'Site Ayarları',
  admin: {
    group: 'Ayarlar',
  },
  access: {
    read: anyone,
    update: authenticated,
  },
  hooks: {
    afterChange: [revalidateGlobalAfterChange],
  },
  fields: [
    {
      type: 'tabs',
      tabs: [
        {
          label: 'Sipariş',
          fields: [
            {
              name: 'minOrderTotal',
              label: 'Minimum sipariş tutarı (TL)',
              type: 'number',
              required: true,
              defaultValue: 5000,
              min: 0,
              admin: { description: 'Sepet toplamı bu tutarın altındaysa sipariş verilemez.' },
            },
            {
              name: 'defaultProductionTime',
              label: 'Varsayılan hazırlanma süresi',
              type: 'text',
              defaultValue: '7-10 iş günü',
              admin: { description: 'Üründe ayrıca süre yazılmamışsa bu gösterilir.' },
            },
            {
              name: 'orderNotificationEmail',
              label: 'Yeni sipariş bildirim e-postası',
              type: 'email',
              access: { read: authenticatedField },
              admin: { description: 'Yeni sipariş gelince bu adrese e-posta gider. Sitede görünmez.' },
            },
          ],
        },
        {
          label: 'İletişim',
          fields: [
            {
              name: 'phone',
              label: 'Telefon',
              type: 'text',
              admin: { placeholder: '0 (5xx) xxx xx xx' },
            },
            {
              name: 'whatsapp',
              label: 'WhatsApp numarası',
              type: 'text',
              admin: {
                placeholder: '905xxxxxxxxx',
                description: 'Ülke koduyla, boşluksuz ve + olmadan yaz (örn. 905321234567).',
              },
              validate: (value: string | null | undefined) =>
                !value || /^90\d{10}$/.test(value) || '90 ile başlayan 12 haneli numara girmelisin (örn. 905321234567)',
            },
            {
              name: 'email',
              label: 'İletişim e-postası',
              type: 'email',
            },
            {
              name: 'address',
              label: 'Adres',
              type: 'textarea',
            },
            {
              name: 'instagram',
              label: 'Instagram kullanıcı adı',
              type: 'text',
              admin: { placeholder: 'kullaniciadi (@ olmadan)' },
            },
          ],
        },
        {
          label: 'Duyuru şeridi',
          fields: [
            {
              name: 'announcement',
              label: 'Duyuru metni',
              type: 'text',
              defaultValue: 'Okul ve kreşlere toplu sipariş',
              admin: {
                description: 'Sitenin en üstündeki pembe şeritte, minimum sipariş tutarının yanında görünür. Boş bırakılabilir.',
              },
            },
          ],
        },
      ],
    },
  ],
}
