import type { MetadataRoute } from 'next'

import { getSitemapEntries } from '@/lib/payload'

// /sitemap.xml: ana sayfa, kategoriler, ürünler ve sabit sayfalar.
// Admin'de kayıt yapılınca src/hooks/revalidateSite.ts bunu da yeniler.
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || ''
  const { products, categories, pages } = await getSitemapEntries()
  const url = (path: string) => `${base}${path}`

  return [
    { url: url('/'), changeFrequency: 'weekly', priority: 1 },
    ...categories.map((c) => ({
      url: url(`/kategori/${c.slug}`),
      lastModified: c.updatedAt,
      changeFrequency: 'weekly' as const,
      priority: 0.8,
    })),
    ...products.map((p) => ({
      url: url(`/urun/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: 'monthly' as const,
      priority: 0.7,
    })),
    ...pages.map((p) => ({
      url: url(`/${p.slug}`),
      lastModified: p.updatedAt,
      changeFrequency: 'yearly' as const,
      priority: 0.3,
    })),
  ]
}
