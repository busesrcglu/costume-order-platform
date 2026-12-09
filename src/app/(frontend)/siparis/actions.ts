'use server'

import { headers } from 'next/headers'

import { placeOrder, type CreateOrderResult } from '@/lib/placeOrder'

/** İstemcinin IP'si (Caddy/proxy arkasında X-Forwarded-For). Sadece bellek içi sınır için; saklanmaz. */
async function clientIp() {
  const h = await headers()
  return h.get('x-forwarded-for')?.split(',')[0]?.trim() || h.get('x-real-ip') || 'bilinmiyor'
}

/** Sipariş formunun çağırdığı sunucu aksiyonu. Asıl iş `src/lib/placeOrder.ts` içinde. */
export async function createOrder(input: unknown): Promise<CreateOrderResult> {
  return placeOrder(input, await clientIp())
}
