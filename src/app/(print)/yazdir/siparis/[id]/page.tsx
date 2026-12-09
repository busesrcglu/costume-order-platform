import type { Metadata } from 'next'
import { headers } from 'next/headers'
import { notFound, redirect } from 'next/navigation'

import { PrintButton } from '@/components/PrintButton'
import { groupOrderItems, statusStyles } from '@/lib/orderAdmin'
import { getPayloadClient } from '@/lib/payload'
import { formatTrPhone } from '@/lib/phone'
import { site } from '@/lib/site'

type Props = { params: Promise<{ id: string }> }

export const metadata: Metadata = { title: 'Atölye çıktısı' }

const dateFmt = new Intl.DateTimeFormat('tr-TR', { dateStyle: 'long', timeStyle: 'short', timeZone: 'Europe/Istanbul' })

// Atölye için yazdırılabilir sipariş özeti. Sadece admin'e giriş yapmış yöneticiler açabilir.
// Fiyat yok (atölyenin işine yaramaz); ürün, yaş ve adet var.
export default async function PrintOrderPage({ params }: Props) {
  const { id } = await params
  const payload = await getPayloadClient()
  const { user } = await payload.auth({ headers: await headers() })
  if (!user) {
    redirect(`${payload.config.routes.admin}/login?redirect=${encodeURIComponent(`/yazdir/siparis/${id}`)}`)
  }

  const orderId = Number(id)
  if (!Number.isInteger(orderId) || orderId < 1) notFound()
  const order = await payload
    .findByID({ collection: 'orders', id: orderId, depth: 0, overrideAccess: false, user })
    .catch(() => null)
  if (!order) notFound()

  const groups = groupOrderItems(order.items ?? [])
  const c = order.customer

  return (
    <main className="mx-auto max-w-[800px] px-8 py-8 text-[13px] leading-relaxed print:p-0">
      <div className="mb-6 flex items-center justify-between gap-4 print:hidden">
        <p className="text-muted">Yazdırmadan önce önizlemeyi kontrol edin.</p>
        <PrintButton />
      </div>

      <header className="flex items-start justify-between border-b-2 border-ink pb-3">
        <div>
          <p className="text-[11px] uppercase tracking-[0.08em] text-muted">{site.name} · Atölye sipariş formu</p>
          <h1 className="text-[24px] font-bold">Sipariş {order.orderNo}</h1>
        </div>
        <div className="text-right">
          <p>{dateFmt.format(new Date(order.createdAt))}</p>
          <p className="font-semibold">{statusStyles[order.status]?.label ?? order.status}</p>
        </div>
      </header>

      <section className="mt-4 grid grid-cols-2 gap-6 border-b border-line pb-4">
        <div>
          <h2 className="text-[11px] uppercase tracking-[0.08em] text-muted">Müşteri</h2>
          {c.institution && <p className="font-semibold">{c.institution}</p>}
          <p>{c.name}</p>
          <p>{formatTrPhone(c.phone)}</p>
        </div>
        <div>
          <h2 className="text-[11px] uppercase tracking-[0.08em] text-muted">Teslimat</h2>
          <p className="whitespace-pre-line">{c.address}</p>
          <p>
            {c.district} / {c.city}
          </p>
        </div>
      </section>

      <section className="mt-5">
        {groups.map((g) => (
          <div key={`${g.code}|${g.title}`} className="mb-5 break-inside-avoid">
            <div className="flex items-baseline justify-between border-b border-ink pb-1">
              <h3 className="text-[15px] font-bold">
                {g.code} · {g.title}
              </h3>
              <span className="font-semibold">{g.quantity} adet</span>
            </div>
            <table className="mt-1 w-full">
              <thead>
                <tr className="text-left text-[11px] uppercase tracking-[0.06em] text-muted">
                  <th className="py-1 font-normal">Yaş</th>
                  <th className="py-1 text-right font-normal">Adet</th>
                  <th className="w-24 py-1 text-right font-normal">Kontrol</th>
                </tr>
              </thead>
              <tbody>
                {g.lines.map((l, i) => (
                  <tr key={i} className="border-b border-line">
                    <td className="py-1.5">{l.ageLabel}</td>
                    <td className="py-1.5 text-right text-[15px] font-bold tabular-nums">{l.quantity}</td>
                    <td className="py-1.5 text-right">☐</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
        <p className="mt-2 text-right text-[15px] font-bold">Toplam: {order.itemCount} adet</p>
      </section>

      {(c.note || order.adminNote) && (
        <section className="mt-6 grid gap-4 border-t border-line pt-4">
          {c.note && (
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.08em] text-muted">Müşteri notu</h2>
              <p className="whitespace-pre-line">{c.note}</p>
            </div>
          )}
          {order.adminNote && (
            <div>
              <h2 className="text-[11px] uppercase tracking-[0.08em] text-muted">İç not</h2>
              <p className="whitespace-pre-line">{order.adminNote}</p>
            </div>
          )}
        </section>
      )}
    </main>
  )
}
