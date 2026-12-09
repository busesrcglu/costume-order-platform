import { describe, expect, it } from 'vitest'

import { ageParam, catalogHref, cleanQuery, pageNumbers, parseCatalogParams } from '@/lib/catalog'
import { richTextToPlain, truncate } from '@/lib/richtext'

const ages = [
  { id: 1, label: '3-4 Yaş' },
  { id: 2, label: '5-6 Yaş' },
  { id: 3, label: '7-8 Yaş' },
]

describe('parseCatalogParams', () => {
  it('varsayılanlar: filtre yok, en yeni, 1. sayfa', () => {
    expect(parseCatalogParams({}, ages)).toEqual({
      ageIds: [],
      ageValues: [],
      sortValue: 'yeni',
      sort: '-createdAt',
      page: 1,
    })
  })

  it('tek ve çoklu yaş seçimini okur', () => {
    expect(parseCatalogParams({ yas: '3-4-yas' }, ages).ageIds).toEqual([1])
    expect(parseCatalogParams({ yas: ['7-8-yas', '3-4-yas'] }, ages).ageIds).toEqual([1, 3])
  })

  it('tanınmayan yaşları, sıralamayı ve sayfayı yok sayar', () => {
    const r = parseCatalogParams({ yas: ['99-yas'], sirala: 'kotu', sayfa: '-3' }, ages)
    expect(r.ageIds).toEqual([])
    expect(r.sortValue).toBe('yeni')
    expect(r.page).toBe(1)
    expect(parseCatalogParams({ sayfa: 'abc' }, ages).page).toBe(1)
  })

  it('fiyat sıralamasını Payload sort değerine çevirir', () => {
    expect(parseCatalogParams({ sirala: 'fiyat-artan' }, ages).sort).toBe('price')
    expect(parseCatalogParams({ sirala: 'fiyat-azalan' }, ages).sort).toBe('-price')
  })
})

describe('catalogHref', () => {
  it('varsayılan değerleri adrese yazmaz', () => {
    expect(catalogHref('/kategori/23-nisan', { sortValue: 'yeni', page: 1 })).toBe('/kategori/23-nisan')
  })

  it('filtreleri korur', () => {
    expect(
      catalogHref('/kategori/23-nisan', { ageValues: ['3-4-yas', '5-6-yas'], sortValue: 'fiyat-artan', page: 2 }),
    ).toBe('/kategori/23-nisan?yas=3-4-yas&yas=5-6-yas&sirala=fiyat-artan&sayfa=2')
    expect(catalogHref('/ara', { q: 'kırmızı etek', page: 3 })).toBe(
      '/ara?q=k%C4%B1rm%C4%B1z%C4%B1+etek&sayfa=3',
    )
  })

  it('yaş etiketi adres adına çevrilir', () => {
    expect(ageParam('10-11 Yaş')).toBe('10-11-yas')
  })
})

describe('pageNumbers', () => {
  it('az sayfada hepsini gösterir', () => {
    expect(pageNumbers(1, 3)).toEqual([1, 2, 3])
  })

  it('çok sayfada araya … koyar', () => {
    expect(pageNumbers(6, 12)).toEqual([1, null, 5, 6, 7, null, 12])
    expect(pageNumbers(1, 12)).toEqual([1, 2, null, 12])
    expect(pageNumbers(12, 12)).toEqual([1, null, 11, 12])
  })
})

describe('cleanQuery', () => {
  it('boşlukları sadeleştirir ve uzunluğu sınırlar', () => {
    expect(cleanQuery('  itfaiyeci   kostümü ')).toBe('itfaiyeci kostümü')
    expect(cleanQuery(['ilk', 'ikinci'])).toBe('ilk')
    expect(cleanQuery(undefined)).toBe('')
    expect(cleanQuery('a'.repeat(200))).toHaveLength(80)
  })
})

describe('richTextToPlain', () => {
  it('paragrafları birleştirip düz metin verir', () => {
    const data = {
      root: {
        type: 'root',
        children: [
          { type: 'paragraph', children: [{ type: 'text', text: 'Birinci' }] },
          { type: 'paragraph', children: [{ type: 'text', text: 'ikinci' }] },
        ],
      },
    }
    expect(richTextToPlain(data)).toBe('Birinci ikinci')
    expect(richTextToPlain(null)).toBe('')
  })

  it('kelime ortasından kesmez', () => {
    expect(truncate('bir iki üç dört', 10)).toBe('bir iki…')
  })
})
