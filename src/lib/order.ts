// Sipariş doğrulama ve fiyat hesabı. Veritabanına bağlı değil; böylece testleri kolay.
// Veritabanı okumaları ve kayıt `src/app/(frontend)/siparis/actions.ts` içinde.

import { z } from 'zod'

import { formatPriceShort } from './format'
import { MAX_LINE_QUANTITY, MAX_LINES } from './limits'
import { normalizeTrMobile, TR_MOBILE_ERROR } from './phone'

export { MAX_LINE_QUANTITY, MAX_LINES }

const requiredText = (message: string, max = 200) => z.string().trim().min(1, message).max(max, 'Bu alan çok uzun')
const optionalText = (max = 200) => z.string().trim().max(max, 'Bu alan çok uzun').optional().default('')

export const orderInputSchema = z.object({
  customer: z.object({
    name: requiredText('Ad soyad yazın', 120),
    phone: z
      .string()
      .trim()
      .transform((value, ctx) => {
        const normalized = normalizeTrMobile(value)
        if (!normalized) {
          ctx.addIssue({ code: 'custom', message: TR_MOBILE_ERROR })
          return z.NEVER
        }
        return normalized
      }),
    email: z.union([z.literal(''), z.email('Geçerli bir e-posta adresi girin')]).optional().default(''),
    institution: optionalText(200),
    city: requiredText('İl seçin', 60),
    district: requiredText('İlçe yazın', 80),
    address: requiredText('Adres yazın', 1000),
    note: optionalText(2000),
  }),
  items: z
    .array(
      z.object({
        productId: z.number().int().positive(),
        ageGroupId: z.number().int().positive(),
        quantity: z
          .number()
          .int('Adet tam sayı olmalı')
          .min(1, 'Adet en az 1 olmalı')
          .max(MAX_LINE_QUANTITY, `Bir satırda en fazla ${MAX_LINE_QUANTITY} adet olabilir`),
        // Müşterinin sepette gördüğü fiyat. Sadece "fiyat değişti mi?" kontrolü için; hesapta kullanılmaz.
        unitPrice: z.number().nonnegative(),
      }),
    )
    .min(1, 'Sepetiniz boş')
    .max(MAX_LINES, 'Sepette çok fazla satır var'),
  consents: z.object({
    preInfo: z.literal(true, { error: 'Ön bilgilendirme formunu onaylamanız gerekiyor' }),
    contract: z.literal(true, { error: 'Mesafeli satış sözleşmesini onaylamanız gerekiyor' }),
    kvkk: z.literal(true, { error: 'KVKK aydınlatma metnini okuduğunuzu onaylamanız gerekiyor' }),
  }),
  // Spam koruması: gizli alan (insanlar boş bırakır) ve formun açıldığı an (ms)
  website: z.string().optional().default(''),
  startedAt: z.number(),
})

export type OrderInput = z.input<typeof orderInputSchema>
export type ParsedOrderInput = z.output<typeof orderInputSchema>
export type CartItemInput = ParsedOrderInput['items'][number]

/** zod hatalarını { "customer.phone": "mesaj" } biçimine çevirir (formda alanın altına yazmak için). */
export function fieldErrorsOf(error: z.ZodError): Record<string, string> {
  const out: Record<string, string> = {}
  for (const issue of error.issues) {
    const key = issue.path.join('.') || '_'
    out[key] ??= issue.message
  }
  return out
}

// ---------------------------------------------------------------------------
// Fiyat hesabı
// ---------------------------------------------------------------------------

export type PricingProduct = {
  id: number
  title: string
  code: string
  price: number
  isActive: boolean
  ageIds: number[]
}

export type PricingAgeGroup = { id: number; label: string }

export type OrderLine = {
  product: number
  productTitle: string
  productCode: string
  ageGroup: number
  ageLabel: string
  unitPrice: number
  quantity: number
  lineTotal: number
}

export type PricingResult =
  | { ok: true; lines: OrderLine[]; itemCount: number; subtotal: number }
  | { ok: false; code: 'INVALID_ITEM'; message: string }
  | { ok: false; code: 'PRICE_CHANGED'; message: string; cart: CartItemInput[] }
  | { ok: false; code: 'BELOW_MINIMUM'; message: string; subtotal: number; minOrderTotal: number }

/** Kuruş üzerinden hesap: 0,1 + 0,2 gibi ondalık hatalarını önler. */
const toKurus = (tl: number) => Math.round(tl * 100)
const toTl = (kurus: number) => kurus / 100

/**
 * Sepeti veritabanındaki güncel ürün bilgileriyle yeniden hesaplar.
 * İstemciden gelen fiyat sadece karşılaştırma için kullanılır.
 *
 * @param products sadece sitede görünür (aktif) ürünler; listede olmayan ürün "satışta değil" sayılır
 */
export function priceOrder(args: {
  items: CartItemInput[]
  products: PricingProduct[]
  ageGroups: PricingAgeGroup[]
  minOrderTotal: number
}): PricingResult {
  const products = new Map(args.products.map((p) => [p.id, p]))
  const ageGroups = new Map(args.ageGroups.map((a) => [a.id, a]))

  // Aynı ürün + yaş iki kez geldiyse adetleri birleştir
  const merged = new Map<string, CartItemInput>()
  for (const item of args.items) {
    const key = `${item.productId}:${item.ageGroupId}`
    const prev = merged.get(key)
    merged.set(key, prev ? { ...prev, quantity: prev.quantity + item.quantity } : { ...item })
  }

  const lines: OrderLine[] = []
  let priceChanged = false

  for (const item of merged.values()) {
    const product = products.get(item.productId)
    if (!product || !product.isActive) {
      return {
        ok: false,
        code: 'INVALID_ITEM',
        message: 'Sepetinizdeki bir ürün artık satışta değil. Lütfen sepetinizi kontrol edin.',
      }
    }
    const age = ageGroups.get(item.ageGroupId)
    if (!age || !product.ageIds.includes(item.ageGroupId)) {
      return {
        ok: false,
        code: 'INVALID_ITEM',
        message: `"${product.title}" için seçilen yaş grubu artık mevcut değil. Lütfen sepetinizi kontrol edin.`,
      }
    }
    if (item.quantity > MAX_LINE_QUANTITY) {
      return {
        ok: false,
        code: 'INVALID_ITEM',
        message: `Bir satırda en fazla ${MAX_LINE_QUANTITY} adet olabilir.`,
      }
    }

    const unitKurus = toKurus(product.price)
    if (toKurus(item.unitPrice) !== unitKurus) priceChanged = true

    lines.push({
      product: product.id,
      productTitle: product.title,
      productCode: product.code,
      ageGroup: age.id,
      ageLabel: age.label,
      unitPrice: toTl(unitKurus),
      quantity: item.quantity,
      lineTotal: toTl(unitKurus * item.quantity),
    })
  }

  if (priceChanged) {
    return {
      ok: false,
      code: 'PRICE_CHANGED',
      message: 'Bazı ürünlerin fiyatı güncellendi. Lütfen yeni tutarı kontrol edip tekrar gönderin.',
      cart: lines.map((l) => ({
        productId: l.product,
        ageGroupId: l.ageGroup,
        quantity: l.quantity,
        unitPrice: l.unitPrice,
      })),
    }
  }

  const itemCount = lines.reduce((sum, l) => sum + l.quantity, 0)
  const subtotal = toTl(lines.reduce((sum, l) => sum + toKurus(l.lineTotal), 0))

  if (toKurus(subtotal) < toKurus(args.minOrderTotal)) {
    return {
      ok: false,
      code: 'BELOW_MINIMUM',
      message: `Minimum sipariş tutarı ${formatPriceShort(args.minOrderTotal)}. Sepetinize ${formatPriceShort(
        Math.ceil(args.minOrderTotal - subtotal),
      )} daha ekleyin.`,
      subtotal,
      minOrderTotal: args.minOrderTotal,
    }
  }

  return { ok: true, lines, itemCount, subtotal }
}
