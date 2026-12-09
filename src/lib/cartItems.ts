import { MAX_LINE_QUANTITY, MAX_LINES } from '@/lib/limits'

// Sepet kalemi. Fiyat ve ad sadece ekranda göstermek için tutulur;
// sipariş verilirken sunucu fiyatı veritabanından yeniden hesaplar.
export type CartItem = {
  productId: number
  slug: string
  title: string
  code: string
  image: string | null
  ageGroupId: number
  ageLabel: string
  unitPrice: number
  quantity: number
}

export const cartKey = (i: Pick<CartItem, 'productId' | 'ageGroupId'>) => `${i.productId}:${i.ageGroupId}`

/**
 * Yeni kalemleri sepete ekler. Aynı ürün ve yaş zaten varsa adedi artırır
 * (en fazla MAX_LINE_QUANTITY); ad, fiyat gibi bilgileri en günceliyle değiştirir.
 * Sepet MAX_LINES satırı geçecekse fazlası eklenmez.
 */
export function mergeCartItems(current: CartItem[], incoming: CartItem[]): CartItem[] {
  const result = current.map((i) => ({ ...i }))
  const index = new Map(result.map((i, n) => [cartKey(i), n]))

  for (const item of incoming) {
    if (!Number.isInteger(item.quantity) || item.quantity < 1) continue
    const at = index.get(cartKey(item))
    if (at !== undefined) {
      const quantity = Math.min(result[at].quantity + item.quantity, MAX_LINE_QUANTITY)
      result[at] = { ...item, quantity }
    } else if (result.length < MAX_LINES) {
      index.set(cartKey(item), result.length)
      result.push({ ...item, quantity: Math.min(item.quantity, MAX_LINE_QUANTITY) })
    }
  }
  return result
}

/** Kuruş hassasiyetinde satır tutarı (0,1 + 0,2 gibi ondalık hatalarını önler). */
export const lineTotal = (unitPrice: number, quantity: number) =>
  (Math.round(unitPrice * 100) * quantity) / 100
