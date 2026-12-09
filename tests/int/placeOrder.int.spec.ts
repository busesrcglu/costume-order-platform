import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'

import config from '@/payload.config'
import { placeOrder } from '@/lib/placeOrder'
import type { Product } from '@/payload-types'

// Gerçek veritabanıyla sipariş akışı. Seed verisi gerekir (`pnpm seed`).
// Testin açtığı siparişler sonunda silinir.

let payload: Payload
let product: Product
const createdOrderNos: string[] = []

const ageIdOf = (p: Product, i = 0) => {
  const a = p.ages[i]
  return typeof a === 'number' ? a : a.id
}

const baseInput = () => ({
  customer: {
    name: 'Test Müşteri',
    phone: '0532 000 00 00',
    institution: 'Test Kreşi',
    city: 'Ankara',
    district: 'Çankaya',
    address: 'Test adresi',
  },
  items: [
    {
      productId: product.id,
      ageGroupId: ageIdOf(product),
      quantity: Math.ceil(5000 / product.price),
      unitPrice: product.price,
    },
  ],
  consents: { preInfo: true, contract: true, kvkk: true },
  website: '',
  startedAt: Date.now() - 10_000,
})

describe('sipariş oluşturma (veritabanı)', () => {
  beforeAll(async () => {
    payload = await getPayload({ config: await config })
    const res = await payload.find({ collection: 'products', where: { isActive: { equals: true } }, limit: 1, depth: 0 })
    if (!res.docs[0]) throw new Error('Önce `pnpm seed` çalıştır')
    product = res.docs[0]
  })

  afterAll(async () => {
    if (createdOrderNos.length) {
      await payload.delete({ collection: 'orders', where: { orderNo: { in: createdOrderNos } } })
    }
  })

  it('siparişi açar, numara verir ve kalemleri snapshot olarak saklar', async () => {
    const res = await placeOrder(baseInput(), 'test-ip-1')
    expect(res.ok).toBe(true)
    if (!res.ok) return
    createdOrderNos.push(res.orderNo)
    expect(res.orderNo).toMatch(/^\d{4}-\d{4,}$/)

    const { docs } = await payload.find({ collection: 'orders', where: { orderNo: { equals: res.orderNo } }, depth: 0 })
    const order = docs[0]
    expect(order.status).toBe('yeni')
    expect(order.customer.phone).toBe('05320000000')
    expect(order.items[0]).toMatchObject({ productTitle: product.title, productCode: product.code, unitPrice: product.price })
    expect(order.subtotal).toBeGreaterThanOrEqual(5000)
    expect(order.consents.kvkkAcceptedAt).toBeTruthy()
  })

  it('minimum tutarın altındaki sepeti reddeder', async () => {
    const input = baseInput()
    input.items[0].quantity = 1
    expect(await placeOrder(input, 'test-ip-2')).toMatchObject({ ok: false, code: 'BELOW_MINIMUM' })
  })

  it('istemcinin gönderdiği düşük fiyatı kabul etmez', async () => {
    const input = baseInput()
    input.items[0].unitPrice = 1
    expect(await placeOrder(input, 'test-ip-3')).toMatchObject({ ok: false, code: 'PRICE_CHANGED' })
  })

  it('honeypot dolu ise reddeder', async () => {
    expect(await placeOrder({ ...baseInput(), website: 'spam' }, 'test-ip-4')).toMatchObject({ ok: false, code: 'SPAM' })
  })

  it('yönetici olmayan biri sipariş açamaz (REST ile aynı kural)', async () => {
    await expect(
      payload.create({
        collection: 'orders',
        overrideAccess: false,
        data: { customer: baseInput().customer, items: [], itemCount: 0, subtotal: 0 } as never,
      }),
    ).rejects.toThrow()
  })
})
