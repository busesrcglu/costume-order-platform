const trMap: Record<string, string> = {
  ç: 'c',
  ğ: 'g',
  ı: 'i',
  i̇: 'i',
  ö: 'o',
  ş: 's',
  ü: 'u',
}

/**
 * Türkçe karakterleri dönüştürerek URL'e uygun metin üretir.
 * "Masal Kahramanları" -> "masal-kahramanlari"
 * "İtfaiyeci Kostümü GK-1001" -> "itfaiyeci-kostumu-gk-1001"
 */
export function slugify(input: string): string {
  return input
    .toLocaleLowerCase('tr-TR')
    .replace(/i̇|[çğıöşü]/g, (ch) => trMap[ch] ?? ch)
    .normalize('NFKD')
    .replace(/[̀-ͯ]/g, '') // kalan aksanları at (é -> e)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
}
