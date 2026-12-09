import type { CollectionConfig } from 'payload'

import { activeOrAuthenticated, authenticated } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidateHooks } from '@/hooks/revalidateSite'
import { rowActionsField } from '@/fields/rowActions'

export const Products: CollectionConfig = {
  slug: 'products',
  labels: {
    singular: 'Ürün',
    plural: 'Ürünler',
  },
  admin: {
    group: 'Ürünler',
    useAsTitle: 'title',
    defaultColumns: ['images', 'title', 'code', 'price', 'categories', 'isActive', 'rowActions'],
    listSearchableFields: ['title', 'code'],
    description: 'Sitede satılan kostümler. Fiyat tüm yaş grupları için aynıdır.',
  },
  defaultSort: '-createdAt',
  access: {
    read: activeOrAuthenticated,
    create: authenticated,
    update: authenticated,
    delete: authenticated,
  },
  hooks: revalidateHooks,
  fields: [
    rowActionsField(),
    {
      type: 'row',
      fields: [
        {
          name: 'title',
          label: 'Ürün adı',
          type: 'text',
          required: true,
          admin: { width: '70%' },
        },
        {
          name: 'code',
          label: 'Ürün kodu',
          type: 'text',
          required: true,
          unique: true,
          index: true,
          admin: { width: '30%', description: 'Örn: GK-1001' },
          hooks: {
            beforeValidate: [({ value }) => (typeof value === 'string' ? value.trim().toLocaleUpperCase('tr-TR') : value)],
          },
        },
      ],
    },
    {
      name: 'images',
      label: 'Fotoğraflar',
      type: 'upload',
      relationTo: 'media',
      hasMany: true,
      required: true,
      minRows: 1,
      admin: {
        components: { Cell: '/components/admin/Cells#CoverImageCell' },
        description:
          'İlk fotoğraf kapak olarak kullanılır; sürükleyerek sırayı değiştirebilirsin. Dikey (2:3) fotoğraflar en iyi sonucu verir.',
      },
    },
    {
      type: 'row',
      fields: [
        {
          name: 'price',
          label: 'Fiyat (TL, KDV dahil)',
          type: 'number',
          required: true,
          min: 0,
          admin: { width: '50%', step: 0.01, components: { Cell: '/components/admin/Cells#PriceCell' } },
        },
        {
          name: 'productionTime',
          label: 'Hazırlanma süresi',
          type: 'text',
          admin: {
            width: '50%',
            description: 'Boş bırakırsan Site Ayarları\'ndaki varsayılan süre gösterilir.',
            placeholder: 'Örn: 7-10 iş günü',
          },
        },
      ],
    },
    {
      name: 'ages',
      label: 'Yaş grupları',
      type: 'relationship',
      relationTo: 'age-groups',
      hasMany: true,
      required: true,
      admin: {
        description: 'Bu kostümün dikilebildiği yaş aralıkları. Müşteri her yaş için ayrı adet girecek.',
      },
    },
    {
      name: 'categories',
      label: 'Kategoriler',
      type: 'relationship',
      relationTo: 'categories',
      hasMany: true,
      required: true,
      admin: {
        description: 'Bir ürün birden fazla kategoride olabilir (örn. hem "23 Nisan" hem "Hayvanlar").',
      },
    },
    {
      name: 'description',
      label: 'Açıklama',
      type: 'richText',
    },
    {
      name: 'includes',
      label: 'Set içeriği',
      type: 'textarea',
      admin: {
        description: 'Kostümle birlikte gelen parçalar. Her satıra bir parça yaz (örn. Etek, Taç, Asa).',
      },
    },
    slugField(['title', 'code']),
    {
      name: 'isActive',
      label: 'Sitede göster',
      type: 'checkbox',
      defaultValue: true,
      index: true,
      admin: {
        position: 'sidebar',
        components: { Cell: '/components/admin/Cells#ActiveCell' },
        description: 'İşareti kaldırırsan ürün siteden gizlenir ama silinmez.',
      },
    },
    {
      name: 'featured',
      label: 'Ana sayfada öne çıkar',
      type: 'checkbox',
      defaultValue: false,
      admin: { position: 'sidebar' },
    },
  ],
}
