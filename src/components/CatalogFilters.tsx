'use client'

import Form from 'next/form'
import Link from 'next/link'

import { sortOptions, type SortValue } from '@/lib/catalog'

type Props = {
  /** Formun gideceği sayfa, örn. /kategori/23-nisan */
  action: string
  ages: { value: string; label: string }[]
  selectedAges: string[]
  sortValue: SortValue
}

// Yaş filtresi (çoklu seçim) ve sıralama. Değer değişince form kendiliğinden gönderilir;
// JavaScript yoksa "Uygula" düğmesiyle çalışır. Seçimler adrese yazılır (?yas=...&sirala=...),
// böylece link paylaşılabilir ve geri tuşu çalışır. Filtre değişince ilk sayfaya dönülür.
export function CatalogFilters({ action, ages, selectedAges, sortValue }: Props) {
  const selected = new Set(selectedAges)

  return (
    <Form
      action={action}
      scroll={false}
      replace
      onChange={(e) => e.currentTarget.requestSubmit()}
      className="flex flex-col gap-4 border-y border-line py-4 lg:flex-row lg:items-center lg:justify-between"
    >
      {ages.length > 0 && (
        <fieldset className="flex flex-wrap items-center gap-2">
          <legend className="sr-only">Yaşa göre filtrele</legend>
          <span
            aria-hidden="true"
            className="mr-1 text-[13px] uppercase tracking-[0.04em] text-muted"
          >
            Yaş
          </span>
          {ages.map((a) => (
            <label key={a.value} className="cursor-pointer">
              <input
                type="checkbox"
                name="yas"
                value={a.value}
                defaultChecked={selected.has(a.value)}
                className="peer sr-only"
              />
              <span className="block rounded-full border border-line px-3.5 py-1.5 text-[13px] transition-colors hover:border-ink peer-checked:border-ink peer-checked:bg-ink peer-checked:text-white peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-rose">
                {a.label}
              </span>
            </label>
          ))}
          {selected.size > 0 && (
            <Link
              href={action}
              scroll={false}
              replace
              className="ml-1 text-[13px] text-rose underline underline-offset-2"
            >
              Temizle
            </Link>
          )}
        </fieldset>
      )}

      <div className="flex items-center gap-2">
        <label htmlFor="sirala" className="text-[13px] uppercase tracking-[0.04em] text-muted">
          Sırala
        </label>
        <select
          id="sirala"
          name="sirala"
          defaultValue={sortValue}
          className="h-10 rounded-full border border-line bg-white px-4 text-[14px]"
        >
          {sortOptions.map((o) => (
            <option key={o.value} value={o.value}>
              {o.label}
            </option>
          ))}
        </select>
        <noscript>
          <button type="submit" className="h-10 rounded-full bg-rose px-4 text-[14px] text-white">
            Uygula
          </button>
        </noscript>
      </div>
    </Form>
  )
}
