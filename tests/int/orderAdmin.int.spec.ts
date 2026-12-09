import { describe, expect, it } from 'vitest'

import { groupOrderItems, telHref, whatsappHref } from '@/lib/orderAdmin'
import { site } from '@/lib/site'

describe('telHref', () => {
  it('kayıtlı numarayı uluslararası tel linkine çevirir', () => {
    expect(telHref('05321234567')).toBe('tel:+905321234567')
    expect(telHref('0532 123 45 67')).toBe('tel:+905321234567')
  })
  it('geçersiz numarada null döner', () => {
    expect(telHref('')).toBeNull()
    expect(telHref('02121234567')).toBeNull()
    expect(telHref(undefined)).toBeNull()
  })
})

describe('whatsappHref', () => {
  it('wa.me linki ve sipariş numaralı hazır mesaj üretir', () => {
    const href = whatsappHref('05321234567', '2026-0012')!
    expect(href.startsWith('https://wa.me/905321234567?text=')).toBe(true)
    const text = decodeURIComponent(href.split('text=')[1])
    expect(text).toContain('2026-0012 numaralı siparişiniz hakkında')
    expect(text).toContain(site.name)
  })
  it('geçersiz numarada null döner', () => {
    expect(whatsappHref('123', '2026-0001')).toBeNull()
  })
})

describe('groupOrderItems', () => {
  it('kalemleri ürüne göre gruplar ve adetleri toplar', () => {
    const items = [
      { productCode: 'GK-1', productTitle: 'A', ageLabel: '3-4 Yaş', quantity: 10 },
      { productCode: 'GK-2', productTitle: 'B', ageLabel: '3-4 Yaş', quantity: 2 },
      { productCode: 'GK-1', productTitle: 'A', ageLabel: '5-6 Yaş', quantity: 5 },
    ]
    const groups = groupOrderItems(items)
    expect(groups.map((g) => [g.code, g.quantity, g.lines.length])).toEqual([
      ['GK-1', 15, 2],
      ['GK-2', 2, 1],
    ])
  })
})
