import type { Metadata } from 'next'
import Form from 'next/form'

import { Pagination } from '@/components/Pagination'
import { ProductGrid } from '@/components/ProductGrid'
import { catalogHref, cleanQuery, parseCatalogParams, type SearchParams } from '@/lib/catalog'
import { searchProducts } from '@/lib/payload'

type Props = { searchParams: Promise<SearchParams> }

export async function generateMetadata({ searchParams }: Props): Promise<Metadata> {
  const q = cleanQuery((await searchParams).q)
  return {
    title: q ? `"${q}" için arama sonuçları` : 'Ürün ara',
    // Arama sonuç sayfaları Google'da listelenmesin
    robots: { index: false, follow: true },
  }
}

// Ürün adı ve ürün kodu içinde arama: /ara?q=itfaiyeci
export default async function SearchPage({ searchParams }: Props) {
  const params = await searchParams
  const q = cleanQuery(params.q)
  const { page } = parseCatalogParams(params, [])
  const tooShort = q.length > 0 && q.length < 2
  const result = q.length >= 2 ? await searchProducts(q, page) : null

  return (
    <div className="mx-auto max-w-site px-4 lg:px-10">
      <h1 className="mt-10 text-center text-[28px] font-normal lg:text-[30px]">Ürün ara</h1>

      <Form action="/ara" role="search" className="mx-auto mt-8 flex max-w-xl gap-2">
        <label htmlFor="q" className="sr-only">
          Ürün adı veya ürün kodu
        </label>
        <input
          id="q"
          name="q"
          type="search"
          defaultValue={q}
          autoFocus={!q}
          maxLength={80}
          placeholder="Ürün adı veya kodu (örn. itfaiyeci, GK-1003)"
          className="h-12 min-w-0 flex-1 rounded-full border border-line px-5 text-[16px] placeholder:text-muted focus:border-ink focus:outline-none"
        />
        <button
          type="submit"
          className="h-12 shrink-0 rounded-full bg-rose px-6 text-[15px] text-white hover:bg-rose-dark"
        >
          Ara
        </button>
      </Form>

      <div className="mt-12">
        {tooShort && <p className="text-center text-muted">Lütfen en az 2 harf yazın.</p>}

        {result && (
          <>
            <p className="mb-8 text-center text-[14px] text-muted" aria-live="polite">
              {result.totalDocs > 0
                ? `"${q}" için ${result.totalDocs} ürün bulundu.`
                : `"${q}" için ürün bulunamadı. Farklı bir kelime ya da ürün kodu deneyin.`}
            </p>
            {result.docs.length > 0 && (
              <>
                <h2 className="sr-only">Arama sonuçları</h2>
                <ProductGrid products={result.docs} />
              </>
            )}
            <Pagination
              page={result.page ?? page}
              totalPages={result.totalPages}
              hrefFor={(n) => catalogHref('/ara', { q, page: n })}
            />
          </>
        )}
      </div>
    </div>
  )
}
