import type { GlobalConfig } from 'payload'

import { anyone, authenticated, authenticatedField } from '@/access'
import { phoneAdmin } from '@/fields/phone'
import { revalidateGlobalAfterChange } from '@/hooks/revalidateSite'
import { toWhatsappNumber } from '@/lib/phone'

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
              ...phoneAdmin('tr'),
              admin: { ...phoneAdmin('tr').admin, placeholder: '0532 123 45 67' },
            },
            {
              name: 'whatsapp',
              label: 'WhatsApp numarası',
              type: 'text',
              ...phoneAdmin('whatsapp'),
              admin: {
                ...phoneAdmin('whatsapp').admin,
                placeholder: '0532 123 45 67',
                description: 'Cep numarasını normal yazman yeterli (örn. 0532 123 45 67).',
              },
              validate: (value: string | null | undefined) =>
                !value || toWhatsappNumber(value) !== null || 'Geçerli bir cep telefonu numarası gir (örn. 0532 123 45 67)',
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
            {
              name: 'etbisQr',
              label: 'ETBİS karekodu',
              type: 'upload',
              relationTo: 'media',
              admin: {
                description:
                  'ETBİS kaydı tamamlanınca e-devletten alınan karekod görselini yükle. Sitenin en altında görünür.',
              },
            },
            {
              name: 'etbisUrl',
              label: 'ETBİS doğrulama linki',
              type: 'text',
              admin: {
                description: 'Karekoda tıklanınca açılacak adres (ETBİS\'in verdiği doğrulama linki). İsteğe bağlı.',
                placeholder: 'https://etbis.ticaret.gov.tr/tr/Home/SearchSiteResult?...',
              },
              validate: (value: string | null | undefined) =>
                !value || /^https:\/\//.test(value) || 'Link https:// ile başlamalı',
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
