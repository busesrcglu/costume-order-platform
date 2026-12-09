import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidateHooks } from '@/hooks/revalidateSite'
import { rowActionsField } from '@/fields/rowActions'
import { sortOrderField } from '@/fields/sortOrder'

export const FOOTER_GROUPS = [
  { label: 'Kurumsal', value: 'kurumsal' },
  { label: 'Sipariş', value: 'siparis' },
  { label: 'Yasal', value: 'yasal' },
  { label: 'Footer\'da gösterme', value: 'yok' },
] as const

// Hakkımızda, SSS, yasal metinler gibi sabit içerikli sayfalar. Adresleri: /<url-adı>
export const Pages: CollectionConfig = {
  slug: 'pages',
  labels: {
    singular: 'Sayfa',
    plural: 'Sayfalar',
  },
  admin: {
    group: 'Ayarlar',
    useAsTitle: 'title',
    defaultColumns: ['title', 'slug', 'footerGroup', 'updatedAt', 'rowActions'],
    description:
      'Hakkımızda, SSS ve yasal metinler. Yasal sayfaların URL adını değiştirme: sipariş formundaki onay kutuları bu adreslere bağlı.',
  },
  defaultSort: 'title',
  access: {
    read: anyone,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: revalidateHooks,
  fields: [
    rowActionsField(),
    {
      name: 'title',
      label: 'Sayfa başlığı',
      type: 'text',
      required: true,
    },
    {
      name: 'content',
      label: 'İçerik',
      type: 'richText',
      required: true,
    },
    {
      name: 'showContactInfo',
      label: 'İletişim bilgilerini göster',
      type: 'checkbox',
      defaultValue: false,
      admin: {
        description: 'İşaretlersen içeriğin altında Site Ayarları\'ndaki telefon, WhatsApp, e-posta ve adres görünür.',
      },
    },
    slugField(['title']),
    {
      name: 'footerGroup',
      label: 'Footer\'daki yeri',
      type: 'select',
      required: true,
      defaultValue: 'kurumsal',
      options: [...FOOTER_GROUPS],
      admin: { position: 'sidebar', description: 'Sayfanın linki sitenin en altında hangi sütunda dursun?' },
    },
    sortOrderField({
      name: 'footerOrder',
      label: 'Footer sırası',
      collection: 'pages',
      titleField: 'title',
      noun: 'sayfası',
      scopeField: 'footerGroup',
      position: 'sidebar',
      description: 'Aynı footer grubunda küçük sayı önce gelir. Bir grupta her sayfanın numarası farklı olmalı.',
    }),
  ],
}
