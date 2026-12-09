import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { AgeQuantityTable } from '@/components/AgeQuantityTable'
import { Breadcrumb } from '@/components/Breadcrumb'
import { ProductGallery } from '@/components/ProductGallery'
import { ProductGrid } from '@/components/ProductGrid'
import { RichText } from '@/components/RichText'
import { formatPrice } from '@/lib/format'
import {
  getActiveProductSlugs,
  getProductBySlug,
  getSiteSettings,
  getSimilarProducts,
  imageOf,
} from '@/lib/payload'
import { richTextToPlain, truncate } from '@/lib/richtext'
import type { AgeGroup, Category } from '@/payload-types'

type Props = { params: Promise<{ slug: string }> }

// Ürün sayfaları derlemede üretilir; admin'de kayıt yapılınca src/hooks/revalidateSite.ts yeniler.
// Sonradan eklenen ürünler ilk ziyarette üretilip önbelleğe alınır.
export async function generateStaticParams() {
  const slugs = await getActiveProductSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) return {}

  const description =
    truncate(richTextToPlain(product.description)) ||
    `${product.title} (${product.code}). Okul ve kreş gösterileri için siparişe özel dikilir.`
  const cover = imageOf(product.images?.[0], 'large')

  return {
    title: product.title,
    description,
    alternates: { canonical: `/urun/${product.slug}` },
    openGraph: {
      title: product.title,
      description,
      images: cover ? [{ url: cover.url, width: 1200, height: 1800, alt: cover.alt }] : undefined,
    },
  }
}

export default async function ProductPage({ params }: Props) {
  const { slug } = await params
  const product = await getProductBySlug(slug)
  if (!product) notFound()

  const settings = await getSiteSettings()
  const categories = (product.categories ?? []).filter((c): c is Category => typeof c === 'object')
  const ages = (product.ages ?? [])
    .filter((a): a is AgeGroup => typeof a === 'object')
    .sort((a, b) => a.order - b.order)
  const similar = await getSimilarProducts(
    product.id,
    categories.map((c) => c.id),
  )

  const images = (product.images ?? []).flatMap((m) => {
    const large = imageOf(m, 'large')
    const thumb = imageOf(m, 'thumbnail')
    return large ? [{ url: large.url, thumb: thumb?.url ?? large.url, alt: large.alt }] : []
  })
  const includes = (product.includes ?? '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean)
  const productionTime = product.productionTime || settings.defaultProductionTime
  const mainCategory = categories[0]

  return (
    <div className="mx-auto max-w-site px-4 lg:px-10">
      <ProductJsonLd
        name={product.title}
        sku={product.code}
        price={product.price}
        slug={product.slug ?? slug}
        images={images.map((i) => i.url)}
        description={richTextToPlain(product.description)}
      />

      <div className="pt-6">
        <Breadcrumb
          items={[
            { label: 'Ana Sayfa', href: '/' },
            ...(mainCategory ? [{ label: mainCategory.title, href: `/kategori/${mainCategory.slug}` }] : []),
            { label: product.title },
          ]}
        />
      </div>

      <div className="mt-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] lg:gap-14">
        <ProductGallery images={images} title={product.title} />

        <div className="lg:sticky lg:top-28 lg:self-start">
          <h1 className="text-[26px] font-normal leading-tight lg:text-[30px]">{product.title}</h1>
          <p className="mt-2 text-[13px] text-muted">Ürün kodu: {product.code}</p>
          <p className="mt-4 text-[22px] font-bold">{formatPrice(product.price)}</p>
          <p className="mt-1 text-[13px] text-muted">Fiyat tüm yaş grupları için aynıdır, KDV dahil.</p>

          {productionTime && (
            <p className="mt-5 rounded-lg bg-pearl px-4 py-3 text-[14px]">
              <span className="font-semibold">Hazırlanma süresi:</span> {productionTime}
              <span className="block text-[13px] text-muted">Kostümler siparişe özel dikilir.</span>
            </p>
          )}

          <div className="mt-6">
            {ages.length > 0 ? (
              <AgeQuantityTable
                product={{
                  id: product.id,
                  slug: product.slug ?? slug,
                  title: product.title,
                  code: product.code,
                  price: product.price,
                  image: imageOf(product.images?.[0], 'thumbnail')?.url ?? null,
                }}
                ages={ages.map((a) => ({ id: a.id, label: a.label }))}
                minOrderTotal={settings.minOrderTotal}
              />
            ) : (
              <p className="text-[14px] text-muted">Bu ürün için yaş grubu tanımlanmamış.</p>
            )}
          </div>

          {includes.length > 0 && (
            <section className="mt-8">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.04em]">Set içeriği</h2>
              <ul className="mt-3 list-disc space-y-1 pl-5 text-[15px]">
                {includes.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ul>
            </section>
          )}

          {product.description && (
            <section className="mt-8">
              <h2 className="text-[13px] font-semibold uppercase tracking-[0.04em]">Açıklama</h2>
              <RichText data={product.description} className="mt-3" />
            </section>
          )}
        </div>
      </div>

      {similar.length > 0 && (
        <section aria-labelledby="benzer" className="mt-20 border-t border-line pt-12">
          <h2 id="benzer" className="text-center text-[22px] font-normal lg:text-[24px]">
            Benzer Kostümler
          </h2>
          <div className="mt-10">
            <ProductGrid products={similar} />
          </div>
        </section>
      )}
    </div>
  )
}

// Google için ürün bilgisi (schema.org Product). Adresler tam URL olmalı.
function ProductJsonLd(props: {
  name: string
  sku: string
  price: number
  slug: string
  images: string[]
  description: string
}) {
  const base = process.env.NEXT_PUBLIC_SERVER_URL || ''
  const data = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: props.name,
    sku: props.sku,
    image: props.images.map((u) => `${base}${u}`),
    description: props.description || undefined,
    offers: {
      '@type': 'Offer',
      price: props.price.toFixed(2),
      priceCurrency: 'TRY',
      // Stok yok, siparişe göre dikiliyor
      availability: 'https://schema.org/MadeToOrder',
      url: `${base}/urun/${props.slug}`,
    },
  }
  return (
    <script
      type="application/ld+json"
      // "<" kaçırılır: metin içinde </script> olsa bile sayfayı bozamaz
      dangerouslySetInnerHTML={{ __html: JSON.stringify(data).replace(/</g, '\\u003c') }}
    />
  )
}
