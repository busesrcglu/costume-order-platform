// Admin paneli sipariş yardımcıları (WhatsApp/telefon linkleri, durum renkleri). DB'siz, test edilebilir.

import { site } from '@/lib/site'

/** Kaydedilen numara "05321234567" biçiminde (bkz. src/lib/phone.ts). */
export function telHref(phone: string | null | undefined): string | null {
  const digits = (phone ?? '').replace(/\D/g, '')
  if (!/^0?5\d{9}$/.test(digits)) return null
  return `tel:+90${digits.slice(-10)}`
}

/** wa.me linki ve hazır mesaj. WhatsApp API kullanılmıyor; link yöneticinin kendi WhatsApp'ını açar. */
export function whatsappHref(phone: string | null | undefined, orderNo: string | null | undefined): string | null {
  const digits = (phone ?? '').replace(/\D/g, '')
  if (!/^0?5\d{9}$/.test(digits)) return null
  const text = orderNo
    ? `Merhaba, ${site.name}'den yazıyorum. ${orderNo} numaralı siparişiniz hakkında`
    : `Merhaba, ${site.name}'den yazıyorum.`
  return `https://wa.me/90${digits.slice(-10)}?text=${encodeURIComponent(text)}`
}

export const statusStyles: Record<string, { label: string; className: string }> = {
  yeni: { label: 'Yeni', className: 'ks-status--yeni' },
  hazirlaniyor: { label: 'Hazırlanıyor', className: 'ks-status--hazirlaniyor' },
  kargoda: { label: 'Kargoda', className: 'ks-status--kargoda' },
  tamamlandi: { label: 'Tamamlandı', className: 'ks-status--tamamlandi' },
  iptal: { label: 'İptal', className: 'ks-status--iptal' },
}

type ItemLike = { productCode: string; productTitle: string; ageLabel: string; quantity: number }

/** Atölye çıktısı için kalemleri ürüne göre gruplar (sipariş sırası korunur). */
export function groupOrderItems<T extends ItemLike>(items: T[]) {
  const groups = new Map<string, { code: string; title: string; lines: T[]; quantity: number }>()
  for (const item of items) {
    const key = `${item.productCode}|${item.productTitle}`
    let g = groups.get(key)
    if (!g) {
      g = { code: item.productCode, title: item.productTitle, lines: [], quantity: 0 }
      groups.set(key, g)
    }
    g.lines.push(item)
    g.quantity += item.quantity
  }
  return [...groups.values()]
}
