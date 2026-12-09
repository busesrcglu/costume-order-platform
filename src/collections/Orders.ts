import type { CollectionAfterChangeHook, CollectionConfig, FieldAccess } from 'payload'

import { authenticated } from '@/access'
import { phoneAdmin } from '@/fields/phone'
import { normalizeTrMobile, TR_MOBILE_ERROR } from '@/lib/phone'
import { rowActionsField } from '@/fields/rowActions'

export const ORDER_STATUSES = [
  { label: 'Yeni', value: 'yeni' },
  { label: 'Hazırlanıyor', value: 'hazirlaniyor' },
  { label: 'Kargoda', value: 'kargoda' },
  { label: 'Tamamlandı', value: 'tamamlandi' },
  { label: 'İptal', value: 'iptal' },
] as const

/** Sipariş anında oluşan alanlar sonradan değiştirilemez (snapshot bozulmasın). */
const neverUpdate: FieldAccess = () => false

/** Kargo bilgileri sadece kargoya verilmiş veya tamamlanmış siparişlerde gösterilir. */
const showShipping = (data: Partial<{ status: string }> | undefined) =>
  data?.status === 'kargoda' || data?.status === 'tamamlandi'

/** "2026-0001" biçiminde sipariş numarası: oluşturulduğu yıl + kayıt numarası. */
export function makeOrderNo(id: number, createdAt: string | Date): string {
  const year = new Date(createdAt).getFullYear()
  return `${year}-${String(id).padStart(4, '0')}`
}

const assignOrderNo: CollectionAfterChangeHook = async ({ doc, operation, req }) => {
  if (operation !== 'create' || doc.orderNo) return doc
  const orderNo = makeOrderNo(doc.id, doc.createdAt)
  await req.payload.update({
    collection: 'orders',
    id: doc.id,
    data: { orderNo },
    req, // aynı veritabanı işlemi (transaction) içinde kalsın
    overrideAccess: true,
  })
  return { ...doc, orderNo }
}

export const Orders: CollectionConfig = {
  slug: 'orders',
  labels: {
    singular: 'Sipariş',
    plural: 'Siparişler',
  },
  admin: {
    group: 'Siparişler',
    useAsTitle: 'orderNo',
    defaultColumns: ['orderNo', 'customerSummary', 'itemCount', 'subtotal', 'status', 'createdAt', 'rowActions'],
    listSearchableFields: ['orderNo', 'customer.name', 'customer.institution', 'customer.phone'],
    description:
      'Siteden gelen sipariş talepleri. Müşteriyi arayıp ödemeyi aldıktan sonra durumu "Hazırlanıyor" yap.',
    components: {
      beforeListTable: ['/components/admin/OrderStatusFilter#OrderStatusFilter'],
    },
  },
  defaultSort: '-createdAt',
  access: {
    read: authenticated,
    // Siparişler sadece sitedeki sipariş formundan (sunucu aksiyonu) açılır; REST/GraphQL'den açılamaz.
    create: () => false,
    update: authenticated,
    delete: authenticated,
  },
  hooks: {
    afterChange: [assignOrderNo],
  },
  fields: [
    rowActionsField({ deleteHint: 'Vazgeçilen siparişleri silmek yerine İptal yapın.' }),
    {
      // Yan sütunda: Ara, WhatsApp'tan yaz, atölye çıktısı
      name: 'actions',
      type: 'ui',
      admin: {
        position: 'sidebar',
        components: { Field: '/components/admin/OrderActions#OrderActions' },
      },
    },
    {
      // Sadece listede görünen "Kurum / müşteri" kolonu (veritabanında saklanmaz)
      name: 'customerSummary',
      label: 'Kurum / müşteri',
      type: 'text',
      virtual: true,
      hooks: {
        afterRead: [({ siblingData }) => siblingData?.customer?.institution || siblingData?.customer?.name || ''],
      },
      admin: {
        readOnly: true,
        disableListFilter: true,
        disableBulkEdit: true,
        condition: () => false,
        components: { Cell: '/components/admin/Cells#CustomerCell' },
      },
    },
    {
      name: 'orderNo',
      label: 'Sipariş no',
      type: 'text',
      unique: true,
      index: true,
      access: { update: neverUpdate },
      admin: {
        readOnly: true,
        position: 'sidebar',
        description: 'Kendiliğinden verilir. Müşteriyle konuşurken bu numarayı kullan.',
      },
    },
    {
      name: 'status',
      label: 'Durum',
      type: 'select',
      required: true,
      defaultValue: 'yeni',
      index: true,
      options: [...ORDER_STATUSES],
      admin: {
        position: 'sidebar',
        components: { Cell: '/components/admin/Cells#OrderStatusCell' },
        description: 'Yeni → Hazırlanıyor → Kargoda → Tamamlandı. Vazgeçilen siparişler için "İptal".',
      },
    },
    {
      name: 'customer',
      label: 'Müşteri',
      type: 'group',
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'name', label: 'Ad Soyad', type: 'text', required: true, admin: { width: '50%' } },
            {
              name: 'phone',
              label: 'Cep telefonu',
              type: 'text',
              required: true,
              ...phoneAdmin('tr'),
              admin: { width: '50%', ...phoneAdmin('tr').admin },
              validate: (value: string | null | undefined) =>
                (typeof value === 'string' && normalizeTrMobile(value) !== null) || TR_MOBILE_ERROR,
            },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'email', label: 'E-posta', type: 'email', admin: { width: '50%' } },
            { name: 'institution', label: 'Kurum / okul adı', type: 'text', admin: { width: '50%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'city', label: 'İl', type: 'text', required: true, admin: { width: '50%' } },
            { name: 'district', label: 'İlçe', type: 'text', required: true, admin: { width: '50%' } },
          ],
        },
        { name: 'address', label: 'Adres', type: 'textarea', required: true },
        {
          name: 'note',
          label: 'Müşteri notu',
          type: 'textarea',
          admin: { description: 'Müşterinin sipariş formuna yazdığı not.' },
        },
      ],
    },
    {
      // Kalemlerin okunaklı tablosu; ham liste aşağıda gizli
      name: 'itemsTable',
      type: 'ui',
      admin: {
        components: { Field: '/components/admin/OrderItemsTable#OrderItemsTable' },
      },
    },
    {
      name: 'items',
      label: 'Sipariş kalemleri',
      type: 'array',
      required: true,
      minRows: 1,
      access: { update: neverUpdate },
      labels: { singular: 'Kalem', plural: 'Kalemler' },
      admin: {
        readOnly: true,
        // Yukarıdaki tablo (itemsTable) gösteriyor; ham liste kalabalık olduğu için gizli
        hidden: true,
        description:
          'Sipariş anındaki ürün adı, kodu ve fiyatı burada saklanır. Ürün sonradan değişse de bu bilgiler değişmez.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            { name: 'product', label: 'Ürün', type: 'relationship', relationTo: 'products', admin: { width: '40%' } },
            { name: 'productTitle', label: 'Ürün adı', type: 'text', required: true, admin: { width: '40%' } },
            { name: 'productCode', label: 'Ürün kodu', type: 'text', required: true, admin: { width: '20%' } },
          ],
        },
        {
          type: 'row',
          fields: [
            { name: 'ageGroup', label: 'Yaş grubu', type: 'relationship', relationTo: 'age-groups', admin: { width: '25%' } },
            { name: 'ageLabel', label: 'Yaş', type: 'text', required: true, admin: { width: '25%' } },
            { name: 'unitPrice', label: 'Birim fiyat (TL)', type: 'number', required: true, min: 0, admin: { width: '20%' } },
            { name: 'quantity', label: 'Adet', type: 'number', required: true, min: 1, admin: { width: '10%' } },
            { name: 'lineTotal', label: 'Tutar (TL)', type: 'number', required: true, min: 0, admin: { width: '20%' } },
          ],
        },
      ],
    },
    {
      type: 'row',
      fields: [
        {
          name: 'itemCount',
          label: 'Toplam adet',
          type: 'number',
          required: true,
          access: { update: neverUpdate },
          admin: { readOnly: true, width: '50%' },
        },
        {
          name: 'subtotal',
          label: 'Toplam tutar (TL)',
          type: 'number',
          required: true,
          access: { update: neverUpdate },
          admin: {
            readOnly: true,
            width: '50%',
            description: 'Kargo ücretsiz (satıcı karşılar).',
            components: { Cell: '/components/admin/Cells#PriceCell' },
          },
        },
      ],
    },
    {
      name: 'shipping',
      label: 'Kargo',
      type: 'group',
      admin: {
        condition: (data) => showShipping(data),
        description: 'Kargoya verirken takip numarasını yaz.',
      },
      fields: [
        {
          type: 'row',
          fields: [
            {
              name: 'carrier',
              label: 'Kargo firması',
              type: 'text',
              // Anlaşmalı firma; farklı bir firmayla gönderilirse elle değiştirilir
              defaultValue: 'Yurtiçi Kargo',
              admin: { width: '50%' },
            },
            {
              name: 'trackingNo',
              label: 'Takip numarası',
              type: 'text',
              admin: { width: '50%' },
              validate: (value: string | null | undefined, { data }: { data: Partial<{ status: string }> }) =>
                data?.status !== 'kargoda' ||
                Boolean(value?.trim()) ||
                'Durumu "Kargoda" yapmak için takip numarası zorunlu.',
            },
          ],
        },
      ],
    },
    {
      name: 'consents',
      label: 'Müşteri onayları',
      type: 'group',
      access: { update: neverUpdate },
      admin: {
        readOnly: true,
        description: 'Müşterinin sözleşmeleri onayladığı zamanlar.',
      },
      fields: [
        {
          name: 'preInfoAcceptedAt',
          label: 'Ön bilgilendirme formu',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy HH:mm' } },
        },
        {
          name: 'contractAcceptedAt',
          label: 'Mesafeli satış sözleşmesi',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy HH:mm' } },
        },
        {
          name: 'kvkkAcceptedAt',
          label: 'KVKK aydınlatma metni',
          type: 'date',
          required: true,
          admin: { date: { pickerAppearance: 'dayAndTime', displayFormat: 'dd.MM.yyyy HH:mm' } },
        },
      ],
    },
    {
      name: 'adminNote',
      label: 'İç not',
      type: 'textarea',
      admin: {
        position: 'sidebar',
        description: 'Sadece yöneticiler görür; müşteriye gitmez. Örn: "Kaparo alındı, 12 Mayıs teslim".',
      },
    },
  ],
}
