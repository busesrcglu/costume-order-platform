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

/** Satırın adedini değiştirir; 0 veya altı satırı siler, üst sınırı uygular. */
export function setLineQuantity(
  items: CartItem[],
  productId: number,
  ageGroupId: number,
  quantity: number,
): CartItem[] {
  const key = cartKey({ productId, ageGroupId })
  const q = Number.isFinite(quantity) ? Math.floor(quantity) : 0
  if (q < 1) return items.filter((i) => cartKey(i) !== key)
  return items.map((i) => (cartKey(i) === key ? { ...i, quantity: Math.min(q, MAX_LINE_QUANTITY) } : i))
}

export type CartGroup = {
  productId: number
  slug: string
  title: string
  code: string
  image: string | null
  unitPrice: number
  lines: CartItem[]
  quantity: number
  total: number
}

/** Sepet sayfası için kalemleri ürüne göre gruplar (ekleme sırası korunur). */
export function groupCartItems(items: CartItem[]): CartGroup[] {
  const groups = new Map<number, CartGroup>()
  for (const item of items) {
    let g = groups.get(item.productId)
    if (!g) {
      g = {
        productId: item.productId,
        slug: item.slug,
        title: item.title,
        code: item.code,
        image: item.image,
        unitPrice: item.unitPrice,
        lines: [],
        quantity: 0,
        total: 0,
      }
      groups.set(item.productId, g)
    }
    g.lines.push(item)
    g.quantity += item.quantity
    g.total = toTl(toKurus(g.total) + toKurus(lineTotal(item.unitPrice, item.quantity)))
  }
  return [...groups.values()]
}

/** Sepetin toplam adedi ve tutarı. */
export function cartTotals(items: CartItem[]) {
  let kurus = 0
  let count = 0
  for (const i of items) {
    kurus += toKurus(lineTotal(i.unitPrice, i.quantity))
    count += i.quantity
  }
  return { count, total: toTl(kurus) }
}

/**
 * Minimum tutar ilerlemesi. `remaining` 0 ise sipariş verilebilir.
 * `percent` ilerleme çubuğu için 0-100.
 */
export function minimumProgress(total: number, minOrderTotal: number) {
  const remaining = Math.max(0, toTl(toKurus(minOrderTotal) - toKurus(total)))
  const percent = minOrderTotal > 0 ? Math.min(100, Math.floor((total / minOrderTotal) * 100)) : 100
  return { remaining, percent, reached: remaining === 0 }
}

const toKurus = (tl: number) => Math.round(tl * 100)
const toTl = (kurus: number) => kurus / 100

/** Kuruş hassasiyetinde satır tutarı (0,1 + 0,2 gibi ondalık hatalarını önler). */
export const lineTotal = (unitPrice: number, quantity: number) =>
  (Math.round(unitPrice * 100) * quantity) / 100
