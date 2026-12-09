import { describe, expect, it } from 'vitest'

import {
  type CartItem,
  cartTotals,
  groupCartItems,
  lineTotal,
  mergeCartItems,
  minimumProgress,
  setLineQuantity,
} from '@/lib/cartItems'
import { cities } from '@/lib/cities'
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

describe('setLineQuantity', () => {
  it('adedi değiştirir, 0 olunca satırı siler', () => {
    const cart = [item(1, 5), item(2, 3)]
    expect(setLineQuantity(cart, 1, 1, 8)[0].quantity).toBe(8)
    expect(setLineQuantity(cart, 1, 1, 0)).toEqual([item(2, 3)])
    expect(setLineQuantity(cart, 1, 1, 5000)[0].quantity).toBe(MAX_LINE_QUANTITY)
  })
})

describe('groupCartItems / cartTotals', () => {
  it('ürüne göre gruplar, toplamları kuruş hassasiyetinde hesaplar', () => {
    const cart = [item(1, 10), item(2, 4, { productId: 2, unitPrice: 0.1 }), item(3, 2)]
    const groups = groupCartItems(cart)
    expect(groups.map((g) => g.productId)).toEqual([1, 2])
    expect(groups[0].lines).toHaveLength(2)
    expect(groups[0]).toMatchObject({ quantity: 12, total: 15000 })
    expect(groups[1].total).toBe(0.4)
    expect(cartTotals(cart)).toEqual({ count: 16, total: 15000.4 })
  })
})

describe('minimumProgress', () => {
  it('kalan tutarı ve yüzdeyi verir', () => {
    expect(minimumProgress(3750, 5000)).toEqual({ remaining: 1250, percent: 75, reached: false })
    expect(minimumProgress(5000, 5000)).toEqual({ remaining: 0, percent: 100, reached: true })
    expect(minimumProgress(9000, 5000).percent).toBe(100)
    expect(minimumProgress(0, 0).reached).toBe(true)
  })
})

describe('cities', () => {
  it('81 il, tekrarsız', () => {
    expect(cities).toHaveLength(81)
    expect(new Set(cities).size).toBe(81)
  })
})
