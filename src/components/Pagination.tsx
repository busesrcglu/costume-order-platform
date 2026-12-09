import Link from 'next/link'

import { pageNumbers } from '@/lib/catalog'

type Props = {
  page: number
  totalPages: number
  /** Sayfa numarasından link adresi üretir (filtreler korunur). */
  hrefFor: (page: number) => string
}

export function Pagination({ page, totalPages, hrefFor }: Props) {
  if (totalPages <= 1) return null

  const base = 'flex h-10 min-w-10 items-center justify-center rounded-full px-3 text-[14px]'

  return (
    <nav aria-label="Sayfalar" className="mt-14 flex justify-center">
      <ul className="flex items-center gap-1">
        <li>
          {page > 1 ? (
            <Link href={hrefFor(page - 1)} className={`${base} hover:bg-pearl`} rel="prev">
              ‹ <span className="sr-only sm:not-sr-only sm:ml-1">Önceki</span>
            </Link>
          ) : null}
        </li>
        {pageNumbers(page, totalPages).map((n, i) =>
          n === null ? (
            <li key={`gap-${i}`} className={`${base} text-muted`} aria-hidden="true">
              …
            </li>
          ) : (
            <li key={n}>
              {n === page ? (
                <span aria-current="page" className={`${base} bg-ink font-semibold text-white`}>
                  {n}
                </span>
              ) : (
                <Link href={hrefFor(n)} className={`${base} hover:bg-pearl`}>
                  {n}
                </Link>
              )}
            </li>
          ),
        )}
        <li>
          {page < totalPages ? (
            <Link href={hrefFor(page + 1)} className={`${base} hover:bg-pearl`} rel="next">
              <span className="sr-only sm:not-sr-only sm:mr-1">Sonraki</span> ›
            </Link>
          ) : null}
        </li>
      </ul>
    </nav>
  )
}
