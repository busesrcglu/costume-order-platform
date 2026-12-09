import { getPayload, type Payload } from 'payload'
import { afterAll, beforeAll, describe, expect, it } from 'vitest'
import config from '@/payload.config'

// Sıra numarası kuralı (src/fields/sortOrder.ts): benzersiz, varsayılanı "en büyük + 1".
// Gerçek veritabanında geçici yaş grupları ve sayfalarla çalışır, sonunda siler.
const context = { disableRevalidate: true }
let payload: Payload
const ageIds: number[] = []
const pageIds: number[] = []

describe('sıra numarası', () => {
  beforeAll(async () => {
    payload = await getPayload({ config })
  })

  afterAll(async () => {
    for (const id of ageIds) await payload.delete({ collection: 'age-groups', id, context }).catch(() => {})
    for (const id of pageIds) await payload.delete({ collection: 'pages', id, context }).catch(() => {})
  })

  it('numara verilmezse en büyük numaranın bir fazlasını alır', async () => {
    const last = await payload.find({ collection: 'age-groups', sort: '-order', limit: 1 })
    const max = last.docs[0]?.order ?? 0
    const doc = await payload.create({ collection: 'age-groups', data: { label: `Test Sıra A ${Date.now()}` } as never, context })
    ageIds.push(doc.id)
    expect(doc.order).toBe(max + 1)
  })

  it('aynı numarayı ikinci kez kabul etmez ve çakışan kaydın adını söyler', async () => {
    const first = await payload.findByID({ collection: 'age-groups', id: ageIds[0] })
    await expect(
      payload.create({
        collection: 'age-groups',
        data: { label: `Test Sıra B ${Date.now()}`, order: first.order },
        context,
      }),
    ).rejects.toThrow(/Sıra/)
    try {
      await payload.create({ collection: 'age-groups', data: { label: `Test Sıra C ${Date.now()}`, order: first.order }, context })
    } catch (e) {
      const data = (e as { data?: { errors?: { message: string }[] } }).data
      expect(data?.errors?.[0]?.message).toContain(`“${first.label}” yaş grubu için kullanılıyor`)
    }
  })

  it('kaydın kendi numarasıyla yeniden kaydedilmesine izin verir', async () => {
    const doc = await payload.update({ collection: 'age-groups', id: ageIds[0], data: { label: `Test Sıra A2 ${Date.now()}` }, context })
    expect(doc.id).toBe(ageIds[0])
  })

  it('footer sırası sadece aynı grup içinde benzersizdir', async () => {
    const order = 900 + Math.floor(Math.random() * 90)
    const paragraph = {
      type: 'paragraph',
      version: 1,
      format: '',
      indent: 0,
      direction: 'ltr',
      textFormat: 0,
      children: [{ type: 'text', text: 'Test', format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
    }
    const content = { root: { type: 'root', children: [paragraph], direction: 'ltr' as const, format: '' as const, indent: 0, version: 1 } }
    const a = await payload.create({
      collection: 'pages',
      data: { title: 'Test A', slug: `test-sira-a-${Date.now()}`, footerGroup: 'kurumsal', footerOrder: order, content },
      context,
    })
    pageIds.push(a.id)
    // Başka grupta aynı numara serbest
    const b = await payload.create({
      collection: 'pages',
      data: { title: 'Test B', slug: `test-sira-b-${Date.now()}`, footerGroup: 'yok', footerOrder: order, content },
      context,
    })
    pageIds.push(b.id)
    // Aynı grupta aynı numara yasak
    await expect(
      payload.create({
        collection: 'pages',
        data: { title: 'Test C', slug: `test-sira-c-${Date.now()}`, footerGroup: 'kurumsal', footerOrder: order, content },
        context,
      }),
    ).rejects.toThrow()
  })
})
