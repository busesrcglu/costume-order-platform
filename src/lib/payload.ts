import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Media } from '@/payload-types'

// Sitenin (frontend) veritabanı okumaları burada toplanıyor.
// `cache` aynı istek içinde aynı sorgunun tekrar çalışmasını önler.
// `overrideAccess: false` → ziyaretçi erişim kuralları uygulanır (gizli ürünler gelmez).

export const getPayloadClient = cache(() => getPayload({ config }))

export const getSiteSettings = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false })
})

export const getMenuCategories = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'categories',
    where: { showInMenu: { equals: true } },
    sort: 'order',
    limit: 20,
    depth: 0,
    overrideAccess: false,
    select: { title: true, slug: true },
  })
  return res.docs
})

export const getFeaturedProducts = cache(async (limit = 8) => {
  const payload = await getPayloadClient()
  const featured = await payload.find({
    collection: 'products',
    where: { and: [{ isActive: { equals: true } }, { featured: { equals: true } }] },
    sort: '-updatedAt',
    limit,
    depth: 1,
    overrideAccess: false,
  })
  if (featured.docs.length > 0) return featured.docs

  // Öne çıkan ürün seçilmemişse en yenileri göster
  const latest = await payload.find({
    collection: 'products',
    where: { isActive: { equals: true } },
    sort: '-createdAt',
    limit,
    depth: 1,
    overrideAccess: false,
  })
  return latest.docs
})

type ImageSize = 'thumbnail' | 'card' | 'large'

/** Görsel ilişkisinden istenen boyutun URL'ini ve alt metnini döndürür. */
export function imageOf(media: number | Media | null | undefined, size: ImageSize = 'card') {
  if (!media || typeof media === 'number') return null
  const url = media.sizes?.[size]?.url ?? media.url
  if (!url) return null
  return { url: toRelativeUrl(url), alt: media.alt }
}

/**
 * Payload, `serverURL` tanımlı olduğu için görsel adresini tam URL verir
 * (http://localhost:3000/api/media/...). next/image'ın `localPatterns` kuralına uysun diye
 * alan adını atıp göreli yol kullanıyoruz; böylece yayında ayrıca alan adı tanımlamak gerekmez.
 */
function toRelativeUrl(url: string) {
  if (url.startsWith('/')) return url
  try {
    const u = new URL(url)
    return `${u.pathname}${u.search}`
  } catch {
    return url
  }
}

/**
 * Sipariş fiyat hesabı için sepetteki ürünlerin ve yaş gruplarının güncel hali.
 * `overrideAccess: false` olduğu için gizli (pasif) ürünler hiç gelmez; hesapta "satışta değil" sayılır.
 */
export async function getOrderPricingData(productIds: number[], ageGroupIds: number[]) {
  const payload = await getPayloadClient()
  const [products, ageGroups] = await Promise.all([
    payload.find({
      collection: 'products',
      where: { id: { in: productIds } },
      limit: productIds.length,
      pagination: false,
      depth: 0,
      overrideAccess: false,
      select: { title: true, code: true, price: true, isActive: true, ages: true },
    }),
    payload.find({
      collection: 'age-groups',
      where: { id: { in: ageGroupIds } },
      limit: ageGroupIds.length,
      pagination: false,
      depth: 0,
      overrideAccess: false,
      select: { label: true },
    }),
  ])

  return {
    products: products.docs.map((p) => ({
      id: p.id,
      title: p.title,
      code: p.code,
      price: p.price,
      isActive: p.isActive === true,
      ageIds: (p.ages ?? []).map((a) => (typeof a === 'number' ? a : a.id)),
    })),
    ageGroups: ageGroups.docs.map((a) => ({ id: a.id, label: a.label })),
  }
}

/** Minimum tutar sipariş anında güncel olmalı; bu yüzden önbelleksiz okunur. */
export async function getMinOrderTotal() {
  const payload = await getPayloadClient()
  const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: false })
  return settings.minOrderTotal ?? 5000
}
