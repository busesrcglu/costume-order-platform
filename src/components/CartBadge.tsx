'use client'

import { useCart, useCartReady } from '@/lib/cart'

// Header'daki sepet ikonunun adet rozeti. Sepet yüklenene kadar hiçbir şey göstermez
// (sunucuda sepet bilinmediği için; aksi halde "0" görünüp sonra değişirdi).
export function CartBadge() {
  const ready = useCartReady()
  const count = useCart((s) => s.items.reduce((sum, i) => sum + i.quantity, 0))
  if (!ready || count === 0) return null
  return (
    <span className="absolute -right-0.5 -top-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-rose px-1 text-[11px] font-semibold leading-none text-white tabular-nums">
      {count > 999 ? '999+' : count}
      <span className="sr-only"> adet ürün</span>
    </span>
  )
}
