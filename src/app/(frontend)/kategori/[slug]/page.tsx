import type { Metadata } from 'next'
import Link from 'next/link'
import { notFound } from 'next/navigation'

import { Breadcrumb } from '@/components/Breadcrumb'
import { CatalogFilters } from '@/components/CatalogFilters'
import { Pagination } from '@/components/Pagination'
import { ProductGrid } from '@/components/ProductGrid'
import { RichText } from '@/components/RichText'
import { ageParam, catalogHref, parseCatalogParams, type SearchParams } from '@/lib/catalog'
import { getCategoryAgeGroups, getCategoryBySlug, getCategoryProducts } from '@/lib/payload'
import { richTextToPlain, truncate } from '@/lib/richtext'

type Props = {
  params: Promise<{ slug: string }>
  searchParams: Promise<SearchParams>
}

// Not: filtre ve sıralama adresten (?yas=, ?sirala=, ?sayfa=) okunduğu için bu sayfa her istekte
// sunucuda oluşturulur. Bu yüzden generateStaticParams kullanılmıyor; derlemede önceden üretmek
// bir işe yaramazdı.

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const category = await getCategoryBySlug(slug)
  if (!category) return {}

  const description =
    truncate(richTextToPlain(category.description)) ||
    `${category.title} gösteri kostümleri. Okul ve kreşlere toplu sipariş, her yaş grubu için ayrı adet.`

  return {
    title: `${category.title} Kostümleri`,
    description,
    // Filtreli/sıralı adresler aynı içeriğin kopyası; arama motoruna tek adres bildir
    alternates: { canonical: `/kategori/${category.slug}` },
    // Alt sayfadaki openGraph üst layout'takinin yerine geçer; varsayılan görseli tekrar ver
    openGraph: {
      title: `${category.title} Kostümleri`,
      description,
      images: [{ url: '/og.png', width: 1200, height: 630 }],
    },
  }
}

export default async function CategoryPage({ params, searchParams }: Props) {
  const { slug } = await params
  const category = await getCategoryBySlug(slug)
  if (!category) notFound()

  const basePath = `/kategori/${category.slug}`
  const ageGroups = await getCategoryAgeGroups(category.id)
  const { ageIds, ageValues, sortValue, sort, page } = parseCatalogParams(
    await searchParams,
    ageGroups,
  )

  const result = await getCategoryProducts({ categoryId: category.id, ageIds, sort, page })
  const filtered = ageIds.length > 0

  return (
    <div className="mx-auto max-w-site px-4 lg:px-10">
      <div className="pt-6">
        <Breadcrumb items={[{ label: 'Ana Sayfa', href: '/' }, { label: category.title }]} />
      </div>

      <header className="mt-6 text-center">
        <h1 className="text-[28px] font-normal lg:text-[30px]">{category.title}</h1>
        <p className="mt-2 text-[14px] text-muted">{result.totalDocs} ürün</p>
      </header>

      <div className="mt-8">
        <CatalogFilters
          // Filtre değişince form yeniden oluşsun (varsayılan seçimler güncellensin)
          key={`${ageValues.join(',')}|${sortValue}`}
          action={basePath}
          ages={ageGroups.map((a) => ({ value: ageParam(a.label), label: a.label }))}
          selectedAges={ageValues}
          sortValue={sortValue}
        />
      </div>

      <div className="mt-10">
        {/* Ekran okuyucular için başlık sırası: h1 > h2 > ürün kartı (h3) */}
        <h2 className="sr-only">Ürünler</h2>
        {result.docs.length > 0 ? (
          <ProductGrid products={result.docs} />
        ) : (
          <div className="py-16 text-center">
            <p className="text-muted">
              {filtered
                ? 'Seçtiğiniz yaş gruplarında bu kategoride ürün yok.'
                : page > 1
                  ? 'Bu sayfada ürün yok.'
                  : 'Bu kategoriye henüz ürün eklenmedi.'}
            </p>
            {(filtered || page > 1) && (
              <Link
                href={basePath}
                className="mt-4 inline-block text-rose underline underline-offset-2"
              >
                Tüm {category.title} ürünlerini gör
              </Link>
            )}
          </div>
        )}
      </div>

      <Pagination
        page={result.page ?? page}
        totalPages={result.totalPages}
        hrefFor={(n) => catalogHref(basePath, { ageValues, sortValue, page: n })}
      />

      {category.description && (
        <section
          aria-label={`${category.title} hakkında`}
          className="mx-auto mt-20 max-w-3xl border-t border-line pt-12"
        >
          <RichText data={category.description} />
        </section>
      )}
    </div>
  )
}
