import type { CollectionSlug, NumberField, Where } from 'payload'

type Options = {
  name: string
  label: string
  description: string
  collection: CollectionSlug
  /** Hata mesajında çakışan kaydın adı için kullanılan alan (örn. 'title') */
  titleField: string
  /** Kaydın türü, hata mesajı için: "kategori", "yaş grubu", "sayfa" */
  noun: string
  /** Numara sadece bu alanın aynı değerleri arasında benzersiz olsun (örn. footer grubu) */
  scopeField?: string
  position?: 'sidebar'
}

/**
 * Sıra numarası alanı. Aynı numara iki kayıtta kullanılamaz (scopeField verilirse aynı grup içinde),
 * yeni kayıt kendiliğinden "en büyük numara + 1" alır ve toplu düzenlemeden çıkarılır
 * (hepsine aynı numarayı vermek sırayı bozar).
 */
export function sortOrderField(o: Options): NumberField {
  return {
    name: o.name,
    label: o.label,
    type: 'number',
    required: true,
    min: 1,
    index: true,
    defaultValue: async ({ req }) => {
      const last = await req.payload.find({
        collection: o.collection,
        sort: `-${o.name}`,
        limit: 1,
        depth: 0,
        pagination: false,
        req,
      })
      const max = Number((last.docs[0] as unknown as Record<string, unknown> | undefined)?.[o.name]) || 0
      return max + 1
    },
    validate: async (value, { req, id, siblingData }) => {
      if (value === null || value === undefined || Number.isNaN(value)) return 'Sıra numarası yazın.'
      if (!Number.isInteger(value) || value < 1) return 'Sıra numarası 1 veya daha büyük bir tam sayı olmalı.'
      if (!req?.payload) return true

      const and: Where[] = [{ [o.name]: { equals: value } }]
      if (id !== undefined) and.push({ id: { not_equals: id } })
      if (o.scopeField) {
        const scope = (siblingData as Record<string, unknown> | undefined)?.[o.scopeField]
        if (scope !== undefined) and.push({ [o.scopeField]: { equals: scope } })
      }
      const clash = await req.payload.find({
        collection: o.collection,
        where: { and },
        limit: 1,
        depth: 0,
        pagination: false,
        req,
      })
      const other = clash.docs[0] as unknown as Record<string, unknown> | undefined
      if (!other) return true
      const name = String(other[o.titleField] ?? '')
      return `${value} numarası “${name}” ${o.noun} için kullanılıyor. Başka bir numara seçin.`
    },
    admin: {
      ...(o.position ? { position: o.position } : {}),
      disableBulkEdit: true,
      description: o.description,
    },
  }
}
