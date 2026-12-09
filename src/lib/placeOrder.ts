import { fieldErrorsOf, orderInputSchema, priceOrder, type CartItemInput } from './order'
import { sendOrderNotification } from './orderEmail'
import { getMinOrderTotal, getOrderPricingData, getPayloadClient } from './payload'
import { orderRateLimiter, spamReason } from './spam'

export type CreateOrderResult =
  | { ok: true; orderNo: string }
  | { ok: false; code: 'VALIDATION'; message: string; fieldErrors: Record<string, string> }
  | { ok: false; code: 'PRICE_CHANGED'; message: string; cart: CartItemInput[] }
  | { ok: false; code: 'BELOW_MINIMUM'; message: string; subtotal: number; minOrderTotal: number }
  | { ok: false; code: 'INVALID_ITEM' | 'SPAM' | 'RATE_LIMIT' | 'SERVER'; message: string }

const GENERIC_ERROR = 'Siparişiniz gönderilemedi. Lütfen birkaç saniye sonra tekrar deneyin.'

/**
 * Sipariş talebi oluşturur. Sitede ödeme yok: sipariş "Yeni" durumunda admin'e düşer,
 * müşteri telefonla aranır. Siparişler sadece buradan açılabilir (Orders.create = false).
 *
 * Next'e bağlı değil (IP dışarıdan verilir); böylece testlerden de çağrılabilir.
 * Sitedeki giriş noktası: `src/app/(frontend)/siparis/actions.ts`.
 */
export async function placeOrder(input: unknown, ip: string): Promise<CreateOrderResult> {
  const parsed = orderInputSchema.safeParse(input)
  if (!parsed.success) {
    return {
      ok: false,
      code: 'VALIDATION',
      message: 'Lütfen işaretli alanları kontrol edin.',
      fieldErrors: fieldErrorsOf(parsed.error),
    }
  }
  const data = parsed.data

  const payload = await getPayloadClient()

  const spam = spamReason(data)
  if (spam) {
    payload.logger.warn(`Sipariş reddedildi (spam: ${spam})`)
    return { ok: false, code: 'SPAM', message: GENERIC_ERROR }
  }

  if (!orderRateLimiter.check(ip)) {
    return {
      ok: false,
      code: 'RATE_LIMIT',
      message: 'Kısa sürede çok fazla sipariş gönderildi. Lütfen biraz sonra tekrar deneyin veya bizi arayın.',
    }
  }

  try {
    const productIds = [...new Set(data.items.map((i) => i.productId))]
    const ageGroupIds = [...new Set(data.items.map((i) => i.ageGroupId))]
    const [{ products, ageGroups }, minOrderTotal] = await Promise.all([
      getOrderPricingData(productIds, ageGroupIds),
      getMinOrderTotal(),
    ])

    const pricing = priceOrder({ items: data.items, products, ageGroups, minOrderTotal })
    if (!pricing.ok) return pricing

    const now = new Date().toISOString()
    const order = await payload.create({
      collection: 'orders',
      // REST'ten sipariş açmak kapalı; burada sunucu kendisi açıyor
      overrideAccess: true,
      data: {
        status: 'yeni',
        customer: {
          ...data.customer,
          email: data.customer.email || undefined,
        },
        items: pricing.lines,
        itemCount: pricing.itemCount,
        subtotal: pricing.subtotal,
        consents: {
          preInfoAcceptedAt: now,
          contractAcceptedAt: now,
          kvkkAcceptedAt: now,
        },
      },
    })

    orderRateLimiter.record(ip)

    const orderNo = order.orderNo as string
    await sendOrderNotification(payload, {
      id: order.id,
      orderNo,
      itemCount: pricing.itemCount,
      subtotal: pricing.subtotal,
    })

    return { ok: true, orderNo }
  } catch (err) {
    payload.logger.error({ err }, 'Sipariş oluşturulamadı')
    return { ok: false, code: 'SERVER', message: GENERIC_ERROR }
  }
}
