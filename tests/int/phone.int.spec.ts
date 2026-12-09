import { describe, expect, it } from 'vitest'

import { formatTrPhone, normalizeTrMobile, normalizeTrPhone, toWhatsappNumber } from '@/lib/phone'

describe('formatTrPhone', () => {
  it('farklı yazımları "0532 123 45 67" biçimine çevirir', () => {
    for (const input of ['05321234567', '5321234567', '+90 532 123 45 67', '905321234567', '0 (532) 123-45-67']) {
      expect(formatTrPhone(input)).toBe('0532 123 45 67')
    }
  })

  it('yazarken yarım numarayı da biçimler', () => {
    expect(formatTrPhone('0')).toBe('0')
    expect(formatTrPhone('0532')).toBe('0532')
    expect(formatTrPhone('05321')).toBe('0532 1')
    expect(formatTrPhone('053212345')).toBe('0532 123 45')
    expect(formatTrPhone('5')).toBe('05')
  })

  it('"+90" yazılırken araya 0 eklemez', () => {
    expect(formatTrPhone('+9')).toBe('9')
    expect(formatTrPhone('+90')).toBe('0')
    expect(formatTrPhone('+905')).toBe('05')
  })

  it('fazla rakamı keser, sabit hat ve 444 numaralarını korur', () => {
    expect(formatTrPhone('053212345678999')).toBe('0532 123 45 67')
    expect(formatTrPhone('02121234567')).toBe('0212 123 45 67')
    expect(formatTrPhone('4441234')).toBe('444 12 34')
    expect(formatTrPhone('')).toBe('')
  })

  it('biçimli numara geçerli cep numarası olarak tanınır', () => {
    expect(normalizeTrMobile(formatTrPhone('5321234567'))).toBe('05321234567')
  })
})

describe('normalizeTrPhone / toWhatsappNumber', () => {
  it('kayıt için sadece rakamlar', () => {
    expect(normalizeTrPhone('0532 123 45 67')).toBe('05321234567')
    expect(normalizeTrPhone(null)).toBe('')
  })

  it('WhatsApp için ülke kodlu', () => {
    expect(toWhatsappNumber('0532 123 45 67')).toBe('905321234567')
    expect(toWhatsappNumber('905321234567')).toBe('905321234567')
    expect(toWhatsappNumber('0212 123 45 67')).toBeNull()
  })
})
