const tl2 = new Intl.NumberFormat('tr-TR', {
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

const tl0 = new Intl.NumberFormat('tr-TR', {
  maximumFractionDigits: 0,
})

/** 1250 -> "1.250,00 TL" */
export function formatPrice(value: number): string {
  return `${tl2.format(value)} TL`
}

/** 5000 -> "5.000 TL" (kuruşsuz, mesajlarda kullanmak için) */
export function formatPriceShort(value: number): string {
  return `${tl0.format(value)} TL`
}
