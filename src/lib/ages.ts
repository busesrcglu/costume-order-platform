import type { AgeGroup } from '@/payload-types'

/**
 * Ürün kartında yaş gruplarını kısa gösterir.
 * ["3-4 Yaş", "4-5 Yaş", ..., "9-10 Yaş"] -> "3-10 yaş"
 * Yazım tanınmazsa ilk ve son etiketi gösterir.
 */
export function ageSummary(ages: (number | AgeGroup)[] | null | undefined): string {
  const docs = (ages ?? [])
    .filter((a): a is AgeGroup => typeof a === 'object' && a !== null)
    .sort((a, b) => a.order - b.order)
  if (docs.length === 0) return ''

  const first = docs[0].label.match(/(\d+)\s*-\s*(\d+)/)
  const last = docs[docs.length - 1].label.match(/(\d+)\s*-\s*(\d+)/)
  if (first && last) return `${first[1]}-${last[2]} yaş`

  return docs.length === 1 ? docs[0].label : `${docs[0].label} – ${docs[docs.length - 1].label}`
}
