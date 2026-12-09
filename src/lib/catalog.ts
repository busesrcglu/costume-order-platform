import { slugify } from '@/lib/slugify'

// Kategori ve arama sayfalarının adres (query string) kuralları. Veritabanına dokunmaz, test edilebilir.
//
//   /kategori/23-nisan?yas=3-4-yas&yas=5-6-yas&sirala=fiyat-artan&sayfa=2

export const PAGE_SIZE = 24

export const sortOptions = [
  { value: 'yeni', label: 'En yeni', sort: '-createdAt' },
  { value: 'fiyat-artan', label: 'Fiyat (artan)', sort: 'price' },
  { value: 'fiyat-azalan', label: 'Fiyat (azalan)', sort: '-price' },
] as const

export type SortValue = (typeof sortOptions)[number]['value']
export const DEFAULT_SORT: SortValue = 'yeni'

export type SearchParams = Record<string, string | string[] | undefined>

type AgeGroupLike = { id: number; label: string }

/** Yaş grubunun adresteki adı: "3-4 Yaş" -> "3-4-yas" */
export const ageParam = (label: string) => slugify(label)

function all(value: string | string[] | undefined): string[] {
  if (value === undefined) return []
  return Array.isArray(value) ? value : [value]
}

function first(value: string | string[] | undefined): string | undefined {
  return Array.isArray(value) ? value[0] : value
}

/**
 * Adresteki filtreleri okur. Tanınmayan değerler sessizce yok sayılır
 * (eski bir link ya da elle yazılmış adres sayfayı bozmasın).
 */
export function parseCatalogParams(params: SearchParams, ageGroups: AgeGroupLike[]) {
  const wanted = new Set(all(params.yas))
  const ages = ageGroups.filter((a) => wanted.has(ageParam(a.label)))

  const sortValue = sortOptions.find((o) => o.value === first(params.sirala))?.value ?? DEFAULT_SORT
  const sort = sortOptions.find((o) => o.value === sortValue)!.sort

  const pageNum = Number.parseInt(first(params.sayfa) ?? '1', 10)
  const page = Number.isFinite(pageNum) && pageNum >= 1 ? pageNum : 1

  return {
    ageIds: ages.map((a) => a.id),
    ageValues: ages.map((a) => ageParam(a.label)),
    sortValue,
    sort,
    page,
  }
}

/**
 * Filtreleri koruyarak link adresi üretir. Varsayılan değerler (ilk sayfa, "En yeni")
 * adrese yazılmaz; böylece aynı sayfanın tek bir adresi olur.
 */
export function catalogHref(
  basePath: string,
  state: { q?: string; ageValues?: string[]; sortValue?: SortValue; page?: number },
) {
  const sp = new URLSearchParams()
  if (state.q) sp.set('q', state.q)
  for (const v of state.ageValues ?? []) sp.append('yas', v)
  if (state.sortValue && state.sortValue !== DEFAULT_SORT) sp.set('sirala', state.sortValue)
  if (state.page && state.page > 1) sp.set('sayfa', String(state.page))
  const qs = sp.toString()
  return qs ? `${basePath}?${qs}` : basePath
}

/**
 * Sayfalamada gösterilecek sayfa numaraları. Çok sayfa varsa araya "…" (null) koyar:
 * 1 … 4 5 6 … 12
 */
export function pageNumbers(current: number, total: number): (number | null)[] {
  if (total <= 7) return Array.from({ length: total }, (_, i) => i + 1)
  const set = new Set(
    [1, total, current - 1, current, current + 1].filter((n) => n >= 1 && n <= total),
  )
  const sorted = [...set].sort((a, b) => a - b)
  const out: (number | null)[] = []
  for (const [i, n] of sorted.entries()) {
    if (i > 0 && n - sorted[i - 1] > 1) out.push(null)
    out.push(n)
  }
  return out
}

/** Arama metnini temizler: boşlukları sadeleştirir, aşırı uzun girdiyi keser. */
export function cleanQuery(value: string | string[] | undefined): string {
  return (first(value) ?? '').replace(/\s+/g, ' ').trim().slice(0, 80)
}
