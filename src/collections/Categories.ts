import type { CollectionConfig } from 'payload'

import { anyone, authenticated } from '@/access'
import { slugField } from '@/fields/slug'
import { revalidateHooks } from '@/hooks/revalidateSite'
import { rowActionsField } from '@/fields/rowActions'
import { sortOrderField } from '@/fields/sortOrder'

export const Categories: CollectionConfig = {
  slug: 'categories',
  labels: {
    singular: 'Kategori',
    plural: 'Kategoriler',
  },
  admin: {
    group: 'Ürünler',
    useAsTitle: 'title',
    defaultColumns: ['title', 'order', 'showInMenu', 'updatedAt', 'rowActions'],
    description: 'Sitenin üst menüsündeki kategoriler. Sırayı "Menü sırası" alanı belirler.',
  },
  defaultSort: 'order',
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
      label: 'Kategori adı',
      type: 'text',
      required: true,
    },
    {
      name: 'image',
      label: 'Kapak görseli',
      type: 'upload',
      relationTo: 'media',
      admin: {
        description: 'Ana sayfadaki kategori kutularında kullanılır (isteğe bağlı).',
      },
    },
    {
      name: 'description',
      label: 'Tanıtım yazısı',
      type: 'richText',
      admin: {
        description:
          'Kategori sayfasının altında görünür. Google\'da bulunmak için faydalı: bu kategorideki kostümleri 2-3 paragrafla anlat.',
      },
    },
    slugField(['title']),
    sortOrderField({
      name: 'order',
      label: 'Menü sırası',
      collection: 'categories',
      titleField: 'title',
      noun: 'kategorisi',
      position: 'sidebar',
      description: 'Küçük sayı önce gelir (1, 2, 3...). Her kategorinin numarası farklı olmalı.',
    }),
    {
      name: 'showInMenu',
      label: 'Üst menüde göster',
      type: 'checkbox',
      defaultValue: true,
      admin: { position: 'sidebar' },
    },
  ],
}
