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

/**
 * Yazarken telefon numarasını biçimler: "05321234567" -> "0532 123 45 67".
 * "+90 532 ...", "90532..." ve "532..." yazımlarını da "0532 ..." biçimine çevirir.
 * Sabit hat da aynı düzende olur ("0212 123 45 67"); "444 12 34" gibi çağrı merkezi numaraları korunur.
 * Yarım numarada da çalışır (yazarken her tuşta çağrılır).
 */
export function formatTrPhone(value: string): string {
  let d = value.replace(/\D/g, '')
  if (d === '') return ''
  if (d.startsWith('444')) {
    d = d.slice(0, 7)
    return [d.slice(0, 3), d.slice(3, 5), d.slice(5, 7)].filter(Boolean).join(' ')
  }
  if (d.startsWith('90')) d = `0${d.slice(2)}`
  else if (d === '9') return '9' // "+90" yazılıyor olabilir, sonraki rakamı bekle
  else if (!d.startsWith('0')) d = `0${d}`
  d = d.slice(0, 11)
  return [d.slice(0, 4), d.slice(4, 7), d.slice(7, 9), d.slice(9, 11)].filter(Boolean).join(' ')
}

/** Kayıt için sadece rakamlar: "0532 123 45 67" -> "05321234567". Boşsa boş döner. */
export function normalizeTrPhone(value: string | null | undefined): string {
  return formatTrPhone(value ?? '').replace(/\D/g, '')
}

/**
 * WhatsApp linki için ülke kodlu biçim: "0532 123 45 67" -> "905321234567".
 * Geçerli bir cep numarası değilse null.
 */
export function toWhatsappNumber(value: string | null | undefined): string | null {
  const mobile = normalizeTrMobile(value ?? '')
  return mobile ? `90${mobile.slice(1)}` : null
}
