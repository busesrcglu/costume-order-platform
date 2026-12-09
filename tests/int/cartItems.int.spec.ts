import { describe, expect, it } from 'vitest'

import { type CartItem, lineTotal, mergeCartItems } from '@/lib/cartItems'
import { MAX_LINE_QUANTITY, MAX_LINES } from '@/lib/limits'

const item = (ageGroupId: number, quantity: number, extra: Partial<CartItem> = {}): CartItem => ({
  productId: 1,
  slug: 'kostum',
  title: 'Kostüm',
  code: 'GK-1',
  image: null,
  ageGroupId,
  ageLabel: `${ageGroupId} Yaş`,
  unitPrice: 1250,
  quantity,
  ...extra,
})

describe('mergeCartItems', () => {
  it('her yaşı ayrı satır olarak ekler', () => {
    expect(mergeCartItems([], [item(1, 10), item(2, 5)])).toHaveLength(2)
  })

  it('aynı ürün ve yaş tekrar eklenince adedi artırır, bilgileri günceller', () => {
    const merged = mergeCartItems([item(1, 10)], [item(1, 5, { unitPrice: 1300 })])
    expect(merged).toEqual([item(1, 15, { unitPrice: 1300 })])
  })

  it('aynı yaş farklı ürünse ayrı satırdır', () => {
    expect(mergeCartItems([item(1, 1)], [item(1, 1, { productId: 2 })])).toHaveLength(2)
  })

  it('geçersiz adetleri atlar ve üst sınırı uygular', () => {
    expect(mergeCartItems([], [item(1, 0), item(2, -3), item(3, 1.5)])).toEqual([])
    expect(mergeCartItems([item(1, MAX_LINE_QUANTITY - 1)], [item(1, 50)])[0].quantity).toBe(MAX_LINE_QUANTITY)
  })

  it('satır sınırını aşmaz', () => {
    const many = Array.from({ length: MAX_LINES + 5 }, (_, i) => item(i + 1, 1))
    expect(mergeCartItems([], many)).toHaveLength(MAX_LINES)
  })

  it('mevcut sepeti değiştirmez (yeni dizi döner)', () => {
    const current = [item(1, 1)]
    mergeCartItems(current, [item(1, 1)])
    expect(current[0].quantity).toBe(1)
  })
})

describe('lineTotal', () => {
  it('kuruş hassasiyetinde hesaplar', () => {
    expect(lineTotal(0.1, 3)).toBe(0.3)
    expect(lineTotal(1250, 12)).toBe(15000)
  })
})
