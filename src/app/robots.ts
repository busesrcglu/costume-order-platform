import type { MetadataRoute } from 'next'

// Arama motorları: site açık; admin, sepet, sipariş ve arama sonuçları dizine girmesin.
export default function robots(): MetadataRoute.Robots {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || ''
  return {
    rules: {
      userAgent: '*',
      allow: '/',
      disallow: ['/admin', '/api', '/sepet', '/siparis', '/ara', '/yazdir'],
    },
    sitemap: base ? `${base}/sitemap.xml` : undefined,
  }
}
