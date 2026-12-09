import config from '@payload-config'
import { getPayload } from 'payload'
import { cache } from 'react'

import type { Where } from 'payload'

import { PAGE_SIZE } from '@/lib/catalog'
import { slugify } from '@/lib/slugify'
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

// Ürün kartı için gereken alanlar. Liste sayfalarında ürünün tamamını (açıklama vb.) çekmeyelim.
const cardSelect = { title: true, slug: true, price: true, images: true, ages: true } as const
const cardPopulate = { 'age-groups': { label: true, order: true } } as const

async function findProductCards(where: Where, sort: string, limit: number, page = 1) {
  const payload = await getPayloadClient()
  return payload.find({
    collection: 'products',
    where: { and: [{ isActive: { equals: true } }, where] },
    sort,
    limit,
    page,
    depth: 1,
    overrideAccess: false,
    select: cardSelect,
    populate: cardPopulate,
  })
}

export type ProductCardDoc = Awaited<ReturnType<typeof findProductCards>>['docs'][number]

export const getFeaturedProducts = cache(async (limit = 8) => {
  const featured = await findProductCards({ featured: { equals: true } }, '-updatedAt', limit)
  if (featured.docs.length > 0) return featured.docs

  // Öne çıkan ürün seçilmemişse en yenileri göster
  const latest = await findProductCards({}, '-createdAt', limit)
  return latest.docs
})

/** Ana sayfadaki kategori kutuları: menüdeki kategoriler, kapak görseliyle. */
export const getHomeCategories = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'categories',
    where: { showInMenu: { equals: true } },
    sort: 'order',
    limit: 20,
    depth: 1,
    overrideAccess: false,
    select: { title: true, slug: true, image: true },
  })
  return res.docs
})

export const getCategoryBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'categories',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: false,
  })
  return res.docs[0] ?? null
})

export const getAgeGroups = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'age-groups',
    sort: 'order',
    pagination: false,
    depth: 0,
    overrideAccess: false,
    select: { label: true, order: true },
  })
  return res.docs
})

/**
 * Kategoride en az bir üründe bulunan yaş grupları.
 * Filtrede hiç sonuç vermeyecek yaşları göstermemek için.
 */
export const getCategoryAgeGroups = cache(async (categoryId: number) => {
  const payload = await getPayloadClient()
  const [products, ageGroups] = await Promise.all([
    payload.find({
      collection: 'products',
      where: { and: [{ isActive: { equals: true } }, { categories: { in: [categoryId] } }] },
      pagination: false,
      depth: 0,
      overrideAccess: false,
      select: { ages: true },
    }),
    getAgeGroups(),
  ])
  const used = new Set(
    products.docs.flatMap((p) => (p.ages ?? []).map((a) => (typeof a === 'number' ? a : a.id))),
  )
  return ageGroups.filter((a) => used.has(a.id))
})

export async function getCategoryProducts(opts: {
  categoryId: number
  ageIds: number[]
  sort: string
  page: number
}) {
  const where: Where = { categories: { in: [opts.categoryId] } }
  const filtered: Where = opts.ageIds.length
    ? { and: [where, { ages: { in: opts.ageIds } }] }
    : where
  return findProductCards(filtered, opts.sort, PAGE_SIZE, opts.page)
}

/**
 * Ürün adında (her kelime geçmeli) veya ürün kodunda arama.
 *
 * Türkçe için iki ek önlem:
 * - Veritabanı büyük "I" harfini "ı" değil "i" yapıyor; aramayı Türkçe kurala göre küçültüp
 *   gönderiyoruz ("KIRMIZI" -> "kırmızı").
 * - Telefonda Türkçe karaktersiz yazılanı ("kirmizi") bulmak için slug'da da arıyoruz; slug zaten
 *   karaktersiz ve küçük harf ("kirmizi-tutu-etekli-...").
 */
export async function searchProducts(q: string, page: number) {
  const or: Where[] = [{ title: { like: q.toLocaleLowerCase('tr-TR') } }, { code: { like: q } }]
  const slugWords = slugify(q).replace(/-/g, ' ')
  if (slugWords) or.push({ slug: { like: slugWords } })
  return findProductCards({ or }, '-createdAt', PAGE_SIZE, page)
}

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
  const settings = await payload.findGlobal({
    slug: 'site-settings',
    depth: 0,
    overrideAccess: false,
  })
  return settings.minOrderTotal ?? 5000
}

/** Ürün detay sayfası. Pasif ürünler `overrideAccess: false` nedeniyle hiç gelmez (404). */
export const getProductBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 1,
    overrideAccess: false,
    populate: {
      categories: { title: true, slug: true },
      'age-groups': { label: true, order: true },
    },
  })
  return res.docs[0] ?? null
})

/** Derlemede önceden üretilecek ürün sayfaları. */
export async function getActiveProductSlugs() {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'products',
    where: { isActive: { equals: true } },
    pagination: false,
    depth: 0,
    overrideAccess: false,
    select: { slug: true },
  })
  return res.docs.map((p) => p.slug).filter((s): s is string => Boolean(s))
}

/** Aynı kategorilerden, bu ürün hariç en yeni ürünler. */
export async function getSimilarProducts(productId: number, categoryIds: number[], limit = 4) {
  if (categoryIds.length === 0) return []
  const res = await findProductCards(
    { and: [{ categories: { in: categoryIds } }, { id: { not_equals: productId } }] },
    '-createdAt',
    limit,
  )
  return res.docs
}

/** Sabit sayfa (Hakkımızda, yasal metinler...). */
export const getPageBySlug = cache(async (slug: string) => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'pages',
    where: { slug: { equals: slug } },
    limit: 1,
    depth: 0,
    overrideAccess: false,
  })
  return res.docs[0] ?? null
})

/** Footer sütunlarındaki sayfa linkleri. */
export const getFooterPages = cache(async () => {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'pages',
    where: { footerGroup: { not_equals: 'yok' } },
    sort: 'footerOrder',
    pagination: false,
    depth: 0,
    overrideAccess: false,
    select: { title: true, slug: true, footerGroup: true },
  })
  return res.docs
})

/** Footer'daki ETBİS karekodu için Site Ayarları (görsel dahil). */
export const getSiteSettingsWithMedia = cache(async () => {
  const payload = await getPayloadClient()
  return payload.findGlobal({ slug: 'site-settings', depth: 1, overrideAccess: false })
})

/** sitemap.xml için tüm açık adresler. */
export async function getSitemapEntries() {
  const payload = await getPayloadClient()
  const common = { pagination: false, depth: 0, overrideAccess: false } as const
  const [products, categories, pages] = await Promise.all([
    payload.find({
      collection: 'products',
      where: { isActive: { equals: true } },
      select: { slug: true, updatedAt: true },
      ...common,
    }),
    payload.find({ collection: 'categories', select: { slug: true, updatedAt: true }, ...common }),
    payload.find({ collection: 'pages', select: { slug: true, updatedAt: true }, ...common }),
  ])
  return { products: products.docs, categories: categories.docs, pages: pages.docs }
}

export async function getAllPageSlugs() {
  const payload = await getPayloadClient()
  const res = await payload.find({
    collection: 'pages',
    pagination: false,
    depth: 0,
    overrideAccess: false,
    select: { slug: true },
  })
  return res.docs.map((p) => p.slug).filter((s): s is string => Boolean(s))
}
