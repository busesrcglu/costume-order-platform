// Türkiye cep telefonu yardımcıları. Hem sipariş formunda hem admin'de kullanılır.

/**
 * "0532 123 45 67", "+90 532 123 45 67", "5321234567" gibi yazımları
 * "05321234567" biçimine çevirir. Geçerli bir cep numarası değilse null döner.
 */
export function normalizeTrMobile(value: string): string | null {
  const digits = value.replace(/\D/g, '')
  const match = /^(?:90|0)?(5\d{9})$/.exec(digits)
  return match ? `0${match[1]}` : null
}

export const TR_MOBILE_ERROR = 'Geçerli bir cep telefonu numarası girin (örn. 0532 123 45 67)'
