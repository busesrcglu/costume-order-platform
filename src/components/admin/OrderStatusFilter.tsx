import Link from 'next/link'
import type { BeforeListTableServerProps } from 'payload'

import { ORDER_STATUSES } from '@/collections/Orders'
import { statusStyles } from '@/lib/orderAdmin'

// Sipariş listesinin üstünde tek tıkla durum filtresi: "Tümü · Yeni (3) · Hazırlanıyor (1) ..."
// Payload'ın kendi "Filtrele" menüsü de çalışır; bu, teknik olmayan kullanım için kısayol.
export async function OrderStatusFilter({ payload, user, searchParams }: BeforeListTableServerProps) {
  const counts = await Promise.all(
    ORDER_STATUSES.map((s) =>
      payload
        .count({ collection: 'orders', where: { status: { equals: s.value } }, overrideAccess: false, user })
        .then((r) => r.totalDocs),
    ),
  )
  // Adres "?where[status][equals]=yeni"; Payload bunu iç içe nesne ya da düz anahtar olarak verebilir
  const sp = (searchParams ?? {}) as Record<string, unknown>
  const nested = (sp.where as { status?: { equals?: unknown } } | undefined)?.status?.equals
  const flat = sp['where[status][equals]']
  const active = String(nested ?? flat ?? '') || undefined
  const base = `${payload.config.routes.admin}/collections/orders`

  return (
    <nav className="ks-filter" aria-label="Duruma göre filtrele">
      <Link href={base} className={`ks-filter__item ${!active ? 'is-active' : ''}`}>
        Tümü
      </Link>
      {ORDER_STATUSES.map((s, i) => (
        <Link
          key={s.value}
          href={`${base}?where[status][equals]=${s.value}`}
          className={`ks-filter__item ${active === s.value ? 'is-active' : ''}`}
        >
          <span className={`ks-dot ${statusStyles[s.value].className}`} aria-hidden="true" />
          {s.label}
          <span className="ks-filter__count">{counts[i]}</span>
        </Link>
      ))}
    </nav>
  )
}
