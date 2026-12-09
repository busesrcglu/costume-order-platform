'use client'

import Image from 'next/image'
import Link from 'next/link'

import { MinimumProgress } from '@/components/MinimumProgress'
import { QuantityStepper } from '@/components/QuantityStepper'
import { useCart, useCartReady } from '@/lib/cart'
import { cartTotals, groupCartItems, lineTotal, minimumProgress } from '@/lib/cartItems'
import { formatPrice } from '@/lib/format'

// Sepet: kalemler ürüne göre gruplu, her yaş ayrı satır. Fiyatlar sepete eklendiği andaki değerlerdir;
// sipariş verilirken sunucu güncel fiyatla yeniden hesaplar ve fark varsa müşteriye bildirir.
export function CartView({ minOrderTotal }: { minOrderTotal: number }) {
  return (
    // Sepet yüklenene kadar içerik boyu bilinmiyor; taban yükseklik düzen kaymasını önler
    <div className="min-h-[60vh]">
      <CartContent minOrderTotal={minOrderTotal} />
    </div>
  )
}

function CartContent({ minOrderTotal }: { minOrderTotal: number }) {
  const ready = useCartReady()
  const items = useCart((s) => s.items)
  const setQuantity = useCart((s) => s.setQuantity)
  const removeItem = useCart((s) => s.removeItem)
  const removeProduct = useCart((s) => s.removeProduct)

  if (!ready) {
    return <div className="mt-10 h-40 animate-pulse rounded-lg bg-pearl" aria-label="Sepet yükleniyor" />
  }

  if (items.length === 0) {
    return (
      <div className="mt-10 text-center">
        <p className="text-muted">Sepetiniz boş.</p>
        <Link
          href="/"
          className="mt-6 inline-block rounded-full bg-rose px-6 py-3 text-[15px] text-white hover:bg-rose-dark"
        >
          Kostümlere göz atın
        </Link>
      </div>
    )
  }

  const groups = groupCartItems(items)
  const { count, total } = cartTotals(items)
  const { reached } = minimumProgress(total, minOrderTotal)

  return (
    <div className="mt-8 grid gap-10 lg:grid-cols-[minmax(0,1fr)_360px] lg:gap-14">
      <ul className="divide-y divide-line border-y border-line">
        {groups.map((g) => (
          <li key={g.productId} className="py-6">
            <div className="flex gap-4">
              <Link href={`/urun/${g.slug}`} className="relative aspect-[2/3] w-20 shrink-0 overflow-hidden bg-pearl sm:w-24">
                {g.image && <Image src={g.image} alt="" fill sizes="96px" className="object-cover" />}
              </Link>
              <div className="min-w-0 flex-1">
                <Link href={`/urun/${g.slug}`} className="text-[15px] leading-snug hover:text-rose">
                  {g.title}
                </Link>
                <p className="mt-1 text-[13px] text-muted">
                  {g.code} · Birim fiyat {formatPrice(g.unitPrice)}
                </p>
                <button
                  type="button"
                  onClick={() => removeProduct(g.productId)}
                  className="mt-2 text-[13px] text-muted underline underline-offset-2 hover:text-rose"
                >
                  Ürünü sepetten çıkar
                </button>
              </div>
            </div>

            <table className="mt-4 w-full text-[14px]">
              <caption className="sr-only">{g.title} yaş grupları</caption>
              <thead className="sr-only">
                <tr>
                  <th scope="col">Yaş grubu</th>
                  <th scope="col">Adet</th>
                  <th scope="col">Tutar</th>
                  <th scope="col">Sil</th>
                </tr>
              </thead>
              <tbody>
                {g.lines.map((l) => {
                  const id = `sepet-${l.productId}-${l.ageGroupId}`
                  return (
                    <tr key={l.ageGroupId}>
                      <th scope="row" className="py-1.5 text-left font-normal">
                        {l.ageLabel}
                      </th>
                      <td className="py-1.5">
                        <QuantityStepper
                          id={id}
                          value={l.quantity}
                          min={1}
                          label={`${g.title} ${l.ageLabel}`}
                          onChange={(n) => setQuantity(l.productId, l.ageGroupId, n)}
                        />
                      </td>
                      <td className="hidden py-1.5 text-right tabular-nums sm:table-cell">
                        {formatPrice(lineTotal(l.unitPrice, l.quantity))}
                      </td>
                      <td className="w-10 py-1.5 text-right">
                        <button
                          type="button"
                          onClick={() => removeItem(l.productId, l.ageGroupId)}
                          aria-label={`${l.ageLabel} satırını sil`}
                          className="inline-flex size-9 items-center justify-center rounded-full text-muted hover:bg-pearl hover:text-rose"
                        >
                          <TrashIcon />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>

            <p className="mt-3 text-right text-[14px]">
              {g.quantity} adet · <strong className="font-semibold tabular-nums">{formatPrice(g.total)}</strong>
            </p>
          </li>
        ))}
      </ul>

      <aside className="lg:sticky lg:top-28 lg:self-start">
        <div className="rounded-lg border border-line p-5">
          <h2 className="text-[13px] font-semibold uppercase tracking-[0.04em]">Sipariş özeti</h2>
          <dl className="mt-4 space-y-2 text-[15px]">
            <div className="flex justify-between">
              <dt className="text-muted">Toplam adet</dt>
              <dd className="tabular-nums">{count}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Kargo</dt>
              <dd>Ücretsiz</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-muted">Toplam</dt>
              <dd className="text-[18px] font-bold tabular-nums">{formatPrice(total)}</dd>
            </div>
          </dl>
          <div className="mt-5">
            <MinimumProgress total={total} minOrderTotal={minOrderTotal} />
          </div>
          {reached ? (
            <Link
              href="/siparis"
              className="mt-5 flex h-12 w-full items-center justify-center rounded-full bg-rose text-[15px] font-semibold text-white hover:bg-rose-dark"
            >
              Siparişi tamamla
            </Link>
          ) : (
            <button
              type="button"
              disabled
              className="mt-5 h-12 w-full cursor-not-allowed rounded-full bg-line text-[15px] font-semibold text-muted"
            >
              Siparişi tamamla
            </button>
          )}
          <p className="mt-3 text-center text-[13px] leading-relaxed text-muted">
            Sitede ödeme alınmaz. Siparişinizi aldıktan sonra sizi arayıp teyit ederiz.
          </p>
        </div>
        <Link href="/" className="mt-4 block text-center text-[14px] text-rose underline underline-offset-2">
          Alışverişe devam et
        </Link>
      </aside>
    </div>
  )
}

function TrashIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M5 7h14M10 11v6M14 11v6M6 7l1 12h10l1-12M9 7V5h6v2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
