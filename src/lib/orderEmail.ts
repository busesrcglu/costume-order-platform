import type { Payload } from 'payload'

import { formatPrice } from './format'
import { site } from './site'

/**
 * Yeni sipariş bildirimi. KVKK gereği müşteri adı, telefonu, adresi YAZILMAZ:
 * e-posta sağlayıcısı yurt dışında olabilir. Detaylar sadece admin panelinde.
 */
export function buildOrderNotification(args: {
  orderNo: string
  itemCount: number
  subtotal: number
  adminUrl: string
}) {
  const subject = `Yeni sipariş: ${args.orderNo}`
  const lines = [
    `${site.name} sitesine yeni bir sipariş talebi geldi.`,
    '',
    `Sipariş no: ${args.orderNo}`,
    `Toplam adet: ${args.itemCount}`,
    `Tutar: ${formatPrice(args.subtotal)}`,
    '',
    `Müşteri bilgileri ve detaylar için panele gir: ${args.adminUrl}`,
  ]
  const text = lines.join('\n')
  const html = lines
    .map((l) => (l === '' ? '<br>' : `<p style="margin:0 0 4px">${escapeHtml(l)}</p>`))
    .join('')
    .replace(escapeHtml(args.adminUrl), `<a href="${escapeHtml(args.adminUrl)}">${escapeHtml(args.adminUrl)}</a>`)
  return { subject, text, html }
}

function escapeHtml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;')
}

/** Bildirimi gönderir. Hata olursa siparişi bozmaz, sadece loglar. */
export async function sendOrderNotification(
  payload: Payload,
  order: { id: number; orderNo: string; itemCount: number; subtotal: number },
) {
  try {
    // Bildirim adresi ziyaretçilere kapalı bir alan; burada sunucu içinde okunuyor
    const settings = await payload.findGlobal({ slug: 'site-settings', depth: 0, overrideAccess: true })
    const to = settings.orderNotificationEmail
    if (!to) {
      payload.logger.warn(`Sipariş ${order.orderNo}: Site Ayarları'nda bildirim e-postası tanımlı değil, e-posta gönderilmedi.`)
      return
    }
    const serverUrl = process.env.NEXT_PUBLIC_SERVER_URL || 'http://localhost:3000'
    const mail = buildOrderNotification({
      orderNo: order.orderNo,
      itemCount: order.itemCount,
      subtotal: order.subtotal,
      adminUrl: `${serverUrl}/admin/collections/orders/${order.id}`,
    })
    // SMTP tanımlı değilse Payload e-postayı konsola yazar (payload.config.ts)
    await payload.sendEmail({ to, ...mail })
  } catch (err) {
    payload.logger.error({ err }, `Sipariş ${order.orderNo}: bildirim e-postası gönderilemedi.`)
  }
}
