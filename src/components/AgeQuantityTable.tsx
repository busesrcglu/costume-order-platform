'use client'

import Link from 'next/link'
import { useState } from 'react'

import { useCart } from '@/lib/cart'
import { lineTotal } from '@/lib/cartItems'
import { formatPrice, formatPriceShort } from '@/lib/format'
import { MAX_LINE_QUANTITY } from '@/lib/limits'

type Props = {
  product: { id: number; slug: string; title: string; code: string; price: number; image: string | null }
  ages: { id: number; label: string }[]
  minOrderTotal: number
}

const clamp = (n: number) => Math.max(0, Math.min(MAX_LINE_QUANTITY, Math.floor(n)))

// Her yaş grubu için ayrı adet. "Sepete ekle" adedi > 0 olan her yaşı ayrı sepet satırı yapar.
// Buradaki tutar sadece bilgi içindir; sipariş verilirken fiyat sunucuda yeniden hesaplanır.
export function AgeQuantityTable({ product, ages, minOrderTotal }: Props) {
  const addItems = useCart((s) => s.addItems)
  const [qty, setQty] = useState<Record<number, number>>({})
  const [added, setAdded] = useState<number | null>(null)

  const totalCount = ages.reduce((sum, a) => sum + (qty[a.id] ?? 0), 0)
  const totalPrice = lineTotal(product.price, totalCount)

  const set = (ageId: number, value: number) => {
    setAdded(null)
    setQty((q) => ({ ...q, [ageId]: clamp(Number.isFinite(value) ? value : 0) }))
  }

  const addToCart = () => {
    const items = ages
      .filter((a) => (qty[a.id] ?? 0) > 0)
      .map((a) => ({
        productId: product.id,
        slug: product.slug,
        title: product.title,
        code: product.code,
        image: product.image,
        ageGroupId: a.id,
        ageLabel: a.label,
        unitPrice: product.price,
        quantity: qty[a.id],
      }))
    if (items.length === 0) return
    addItems(items)
    setAdded(totalCount)
    setQty({})
  }

  return (
    <div>
      <table className="w-full border-y border-line text-[15px]">
        <caption className="sr-only">Yaş gruplarına göre adet</caption>
        <thead className="sr-only">
          <tr>
            <th scope="col">Yaş grubu</th>
            <th scope="col">Adet</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-line">
          {ages.map((a) => {
            const value = qty[a.id] ?? 0
            const inputId = `adet-${a.id}`
            return (
              <tr key={a.id}>
                <th scope="row" className="py-2.5 text-left font-normal">
                  <label htmlFor={inputId}>{a.label}</label>
                </th>
                <td className="py-2.5">
                  <div className="ml-auto flex w-fit items-center rounded-full border border-line">
                    <button
                      type="button"
                      onClick={() => set(a.id, value - 1)}
                      disabled={value === 0}
                      aria-label={`${a.label} adedini azalt`}
                      className="flex size-10 items-center justify-center rounded-full text-[18px] hover:bg-pearl disabled:text-line disabled:hover:bg-transparent"
                    >
                      −
                    </button>
                    <input
                      id={inputId}
                      type="text"
                      inputMode="numeric"
                      pattern="[0-9]*"
                      autoComplete="off"
                      value={value === 0 ? '' : String(value)}
                      placeholder="0"
                      onChange={(e) => set(a.id, Number(e.target.value.replace(/\D/g, '') || 0))}
                      onFocus={(e) => e.currentTarget.select()}
                      className="w-12 bg-transparent text-center text-[16px] tabular-nums placeholder:text-muted focus:outline-none"
                    />
                    <button
                      type="button"
                      onClick={() => set(a.id, value + 1)}
                      aria-label={`${a.label} adedini artır`}
                      className="flex size-10 items-center justify-center rounded-full text-[18px] hover:bg-pearl"
                    >
                      +
                    </button>
                  </div>
                </td>
              </tr>
            )
          })}
        </tbody>
      </table>

      <div className="mt-4 flex items-baseline justify-between text-[15px]" aria-live="polite">
        <span className="text-muted">
          Toplam <strong className="font-semibold text-ink tabular-nums">{totalCount}</strong> adet
        </span>
        <strong className="text-[18px] font-bold tabular-nums">{formatPrice(totalPrice)}</strong>
      </div>

      <button
        type="button"
        onClick={addToCart}
        disabled={totalCount === 0}
        className="mt-4 h-12 w-full rounded-full bg-rose text-[15px] font-semibold text-white transition-colors hover:bg-rose-dark disabled:cursor-not-allowed disabled:bg-line disabled:text-muted"
      >
        {totalCount === 0 ? 'Adet seçin' : 'Sepete ekle'}
      </button>

      <div role="status" className="min-h-0">
        {added !== null && (
          <p className="mt-3 flex flex-wrap items-center justify-center gap-x-2 rounded-lg bg-blush px-4 py-3 text-[14px] text-ink">
            <span>
              <strong className="font-semibold">{added} adet</strong> sepete eklendi
            </span>
            <span aria-hidden="true">·</span>
            <Link href="/sepet" className="font-semibold underline underline-offset-2">
              Sepete git
            </Link>
          </p>
        )}
      </div>

      <p className="mt-3 text-center text-[13px] text-muted">
        Minimum sipariş tutarı {formatPriceShort(minOrderTotal)}. Farklı kostümleri aynı sepette birleştirebilirsiniz.
      </p>
    </div>
  )
}
