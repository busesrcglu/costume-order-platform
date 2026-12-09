import type { UIFieldServerProps } from 'payload'

import { formatPrice } from '@/lib/format'
import type { Order } from '@/payload-types'

// Sipariş detayında kalemleri okunaklı bir tablo olarak gösterir (ham "kalemler" listesinin yerine).
// Bu bilgiler sipariş anındaki kopyadır; ürün sonradan değişse de burada değişmez.
export function OrderItemsTable({ data }: UIFieldServerProps) {
  const order = data as Partial<Order>
  const items = order.items ?? []

  if (items.length === 0) {
    return null
  }

  return (
    <div className="ks-panel">
      <h3 className="ks-panel__title">Sipariş kalemleri</h3>
      <div className="ks-table-wrap">
        <table className="ks-table">
          <thead>
            <tr>
              <th>Kod</th>
              <th>Ürün</th>
              <th>Yaş</th>
              <th className="ks-num">Adet</th>
              <th className="ks-num">Birim fiyat</th>
              <th className="ks-num">Tutar</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={item.id ?? i}>
                <td className="ks-nowrap">{item.productCode}</td>
                <td>{item.productTitle}</td>
                <td className="ks-nowrap">{item.ageLabel}</td>
                <td className="ks-num">{item.quantity}</td>
                <td className="ks-num ks-nowrap">{formatPrice(item.unitPrice)}</td>
                <td className="ks-num ks-nowrap">{formatPrice(item.lineTotal)}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <th colSpan={3}>Toplam</th>
              <th className="ks-num">{order.itemCount}</th>
              <th />
              <th className="ks-num ks-nowrap">{formatPrice(order.subtotal ?? 0)}</th>
            </tr>
          </tfoot>
        </table>
      </div>
      <p className="ks-help">Kargo ücretsizdir (satıcı karşılar). Fiyatlar sipariş anındaki fiyatlardır.</p>
    </div>
  )
}
