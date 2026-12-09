import { describe, expect, it } from 'vitest'

import { makeOrderNo } from '@/collections/Orders'
import { orderInputSchema, priceOrder, type PricingAgeGroup, type PricingProduct } from '@/lib/order'
import { buildOrderNotification } from '@/lib/orderEmail'
import { normalizeTrMobile } from '@/lib/phone'
import { createRateLimiter, spamReason } from '@/lib/spam'

// Veritabanı gerektirmeyen sipariş testleri: fiyat hesabı, minimum tutar, yaş grubu, pasif ürün.

const ages: PricingAgeGroup[] = [
  { id: 1, label: '3-4 Yaş' },
  { id: 2, label: '5-6 Yaş' },
  { id: 3, label: '7-8 Yaş' },
]

const products: PricingProduct[] = [
  { id: 10, title: 'Prenses Kostümü', code: 'GK-1001', price: 1250, isActive: true, ageIds: [1, 2] },
  { id: 11, title: 'Arı Kostümü', code: 'GK-1002', price: 899.9, isActive: true, ageIds: [1, 2, 3] },
  { id: 12, title: 'Eski Kostüm', code: 'GK-0999', price: 500, isActive: false, ageIds: [1] },
]

const price = (items: Parameters<typeof priceOrder>[0]['items'], minOrderTotal = 5000) =>
  priceOrder({ items, products, ageGroups: ages, minOrderTotal })

describe('fiyat hesabı', () => {
  it('toplamı veritabanı fiyatından hesaplar ve snapshot satırları üretir', () => {
    const res = price([
      { productId: 10, ageGroupId: 1, quantity: 2, unitPrice: 1250 },
      { productId: 10, ageGroupId: 2, quantity: 1, unitPrice: 1250 },
      { productId: 11, ageGroupId: 3, quantity: 3, unitPrice: 899.9 },
    ])
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.itemCount).toBe(6)
    // 3 × 1250 + 3 × 899,90 = 6449,70 (ondalık hatası olmadan)
    expect(res.subtotal).toBe(6449.7)
    expect(res.lines[2]).toEqual({
      product: 11,
      productTitle: 'Arı Kostümü',
      productCode: 'GK-1002',
      ageGroup: 3,
      ageLabel: '7-8 Yaş',
      unitPrice: 899.9,
      quantity: 3,
      lineTotal: 2699.7,
    })
  })

  it('aynı ürün ve yaş iki kez geldiyse adetleri birleştirir', () => {
    const res = price([
      { productId: 10, ageGroupId: 1, quantity: 2, unitPrice: 1250 },
      { productId: 10, ageGroupId: 1, quantity: 2, unitPrice: 1250 },
    ])
    expect(res.ok).toBe(true)
    if (!res.ok) return
    expect(res.lines).toHaveLength(1)
    expect(res.lines[0].quantity).toBe(4)
    expect(res.subtotal).toBe(5000)
  })

  it('istemciden gelen fiyat farklıysa güncel sepeti döndürür', () => {
    const res = price([{ productId: 10, ageGroupId: 1, quantity: 5, unitPrice: 1 }])
    expect(res.ok).toBe(false)
    if (res.ok || res.code !== 'PRICE_CHANGED') throw new Error('PRICE_CHANGED bekleniyordu')
    expect(res.cart).toEqual([{ productId: 10, ageGroupId: 1, quantity: 5, unitPrice: 1250 }])
  })
})

describe('minimum tutar', () => {
  it('tutar sınırın altındaysa reddeder', () => {
    const res = price([{ productId: 10, ageGroupId: 1, quantity: 3, unitPrice: 1250 }])
    expect(res.ok).toBe(false)
    if (res.ok || res.code !== 'BELOW_MINIMUM') throw new Error('BELOW_MINIMUM bekleniyordu')
    expect(res.subtotal).toBe(3750)
    expect(res.message).toContain('5.000 TL')
    expect(res.message).toContain('1.250 TL')
  })

  it('tutar tam sınıra eşitse kabul eder', () => {
    expect(price([{ productId: 10, ageGroupId: 1, quantity: 4, unitPrice: 1250 }]).ok).toBe(true)
  })

  it("Site Ayarları'ndaki değeri kullanır", () => {
    expect(price([{ productId: 10, ageGroupId: 1, quantity: 4, unitPrice: 1250 }], 6000).ok).toBe(false)
    expect(price([{ productId: 10, ageGroupId: 1, quantity: 1, unitPrice: 1250 }], 1000).ok).toBe(true)
  })
})

describe('geçersiz yaş grubu', () => {
  it('ürünün yaş listesinde olmayan yaşı reddeder', () => {
    const res = price([{ productId: 10, ageGroupId: 3, quantity: 10, unitPrice: 1250 }])
    expect(res).toMatchObject({ ok: false, code: 'INVALID_ITEM' })
  })

  it('var olmayan yaş grubunu reddeder', () => {
    const res = price([{ productId: 11, ageGroupId: 99, quantity: 10, unitPrice: 899.9 }])
    expect(res).toMatchObject({ ok: false, code: 'INVALID_ITEM' })
  })
})

describe('pasif ürün', () => {
  it('sitede gizli ürünü reddeder', () => {
    const res = price([{ productId: 12, ageGroupId: 1, quantity: 20, unitPrice: 500 }])
    expect(res).toMatchObject({ ok: false, code: 'INVALID_ITEM' })
  })

  it('veritabanında bulunamayan ürünü reddeder', () => {
    const res = price([{ productId: 404, ageGroupId: 1, quantity: 20, unitPrice: 500 }])
    expect(res).toMatchObject({ ok: false, code: 'INVALID_ITEM' })
  })
})

describe('form doğrulama', () => {
  const valid = {
    customer: {
      name: 'Ayşe Yılmaz',
      phone: '+90 532 123 45 67',
      city: 'İstanbul',
      district: 'Kadıköy',
      address: 'Örnek Mah. 1. Sok. No: 2',
    },
    items: [{ productId: 10, ageGroupId: 1, quantity: 4, unitPrice: 1250 }],
    consents: { preInfo: true, contract: true, kvkk: true },
    startedAt: Date.now() - 10_000,
  }

  it('geçerli girdiyi kabul eder ve telefonu düzenler', () => {
    const res = orderInputSchema.safeParse(valid)
    expect(res.success).toBe(true)
    expect(res.data?.customer.phone).toBe('05321234567')
    expect(res.data?.customer.email).toBe('')
  })

  it('onay kutuları işaretlenmemişse reddeder', () => {
    const res = orderInputSchema.safeParse({ ...valid, consents: { preInfo: true, contract: false, kvkk: true } })
    expect(res.success).toBe(false)
  })

  it('sıfır veya ondalık adedi reddeder', () => {
    expect(orderInputSchema.safeParse({ ...valid, items: [{ ...valid.items[0], quantity: 0 }] }).success).toBe(false)
    expect(orderInputSchema.safeParse({ ...valid, items: [{ ...valid.items[0], quantity: 1.5 }] }).success).toBe(false)
  })

  it('TR cep telefonu biçimlerini tanır', () => {
    expect(normalizeTrMobile('0532 123 45 67')).toBe('05321234567')
    expect(normalizeTrMobile('5321234567')).toBe('05321234567')
    expect(normalizeTrMobile('0212 123 45 67')).toBeNull()
    expect(normalizeTrMobile('12345')).toBeNull()
  })
})

describe('spam koruması', () => {
  const now = 1_000_000_000

  it('honeypot dolu veya form çok hızlı gönderildiyse reddeder', () => {
    expect(spamReason({ website: 'http://spam', startedAt: now - 10_000 }, now)).toBe('honeypot')
    expect(spamReason({ startedAt: now - 1000 }, now)).toBe('too-fast')
    expect(spamReason({ startedAt: now - 5000 }, now)).toBeNull()
  })

  it('IP başına sınırı uygular ve süre dolunca açar', () => {
    const limiter = createRateLimiter({ limit: 5, windowMs: 600_000 })
    for (let i = 0; i < 5; i++) {
      expect(limiter.check('1.2.3.4', now)).toBe(true)
      limiter.record('1.2.3.4', now)
    }
    expect(limiter.check('1.2.3.4', now)).toBe(false)
    expect(limiter.check('5.6.7.8', now)).toBe(true)
    expect(limiter.check('1.2.3.4', now + 600_001)).toBe(true)
  })
})

describe('sipariş no ve bildirim', () => {
  it('yıl + kayıt numarasından üretilir', () => {
    expect(makeOrderNo(1, '2026-05-01T10:00:00Z')).toBe('2026-0001')
    expect(makeOrderNo(12345, '2027-01-01T12:00:00Z')).toBe('2027-12345')
  })

  it('bildirim e-postası kişisel veri içermez', () => {
    const mail = buildOrderNotification({
      orderNo: '2026-0007',
      itemCount: 12,
      subtotal: 15000,
      adminUrl: 'http://localhost:3000/admin/collections/orders/7',
    })
    expect(mail.subject).toBe('Yeni sipariş: 2026-0007')
    expect(mail.text).toContain('Toplam adet: 12')
    expect(mail.text).toContain('15.000,00 TL')
  })
})
