import type { UIFieldServerProps } from 'payload'

import { telHref, whatsappHref } from '@/lib/orderAdmin'
import { formatTrPhone } from '@/lib/phone'
import type { Order } from '@/payload-types'

// Sipariş detayının yan sütunu: müşteriyi arama, WhatsApp'tan yazma ve atölye çıktısı.
export function OrderActions({ data, id }: UIFieldServerProps) {
  const order = data as Partial<Order>
  const phone = order.customer?.phone
  const tel = telHref(phone)
  const wa = whatsappHref(phone, order.orderNo)

  if (!id) return null

  return (
    <div className="ks-actions">
      <p className="ks-actions__title">Müşteriyle iletişim</p>
      {phone && <p className="ks-actions__phone">{formatTrPhone(phone)}</p>}
      <div className="ks-actions__buttons">
        {tel && (
          <a href={tel} className="ks-btn">
            📞 Ara
          </a>
        )}
        {wa && (
          <a href={wa} target="_blank" rel="noopener noreferrer" className="ks-btn ks-btn--wa">
            💬 WhatsApp&apos;tan yaz
          </a>
        )}
        <a href={`/yazdir/siparis/${id}`} target="_blank" rel="noopener" className="ks-btn ks-btn--ghost">
          🖨️ Atölye çıktısı
        </a>
      </div>
      <p className="ks-help">
        WhatsApp butonu kendi WhatsApp&apos;ını açar ve mesajın başını hazır yazar; göndermeden önce
        değiştirebilirsin.
      </p>
    </div>
  )
}
