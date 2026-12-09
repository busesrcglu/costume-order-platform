'use client'

import { useSyncExternalStore } from 'react'
import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { type CartItem, cartKey, mergeCartItems, setLineQuantity } from '@/lib/cartItems'

// Sepet tarayıcıda (localStorage) tutulur; üyelik yok. Anahtar sürümlü: kalem yapısı değişirse
// 'sepet-v2' yapıp eski sepeti yok sayarız.
//
// `skipHydration`: sunucu sepeti bilmez. Sepet, sayfa tarayıcıda açıldıktan sonra <CartSync />
// tarafından yüklenir; böylece sunucu ve tarayıcı aynı HTML'i üretir (hydration hatası olmaz).
// Sepete bağlı bileşenler yüklenene kadar `useCartReady()` false döner.
type CartState = {
  items: CartItem[]
  addItems: (items: CartItem[]) => void
  setQuantity: (productId: number, ageGroupId: number, quantity: number) => void
  removeItem: (productId: number, ageGroupId: number) => void
  removeProduct: (productId: number) => void
  /** Sunucu "fiyat değişti" dediğinde sepetteki fiyatları günceller. */
  updatePrices: (prices: { productId: number; ageGroupId: number; unitPrice: number }[]) => void
  clear: () => void
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItems: (incoming) => set((s) => ({ items: mergeCartItems(s.items, incoming) })),
      setQuantity: (productId, ageGroupId, quantity) =>
        set((s) => ({ items: setLineQuantity(s.items, productId, ageGroupId, quantity) })),
      removeItem: (productId, ageGroupId) =>
        set((s) => ({
          items: s.items.filter((i) => cartKey(i) !== cartKey({ productId, ageGroupId })),
        })),
      removeProduct: (productId) =>
        set((s) => ({ items: s.items.filter((i) => i.productId !== productId) })),
      updatePrices: (prices) =>
        set((s) => {
          const byKey = new Map(prices.map((p) => [cartKey(p), p.unitPrice]))
          return {
            items: s.items.map((i) => ({ ...i, unitPrice: byKey.get(cartKey(i)) ?? i.unitPrice })),
          }
        }),
      clear: () => set({ items: [] }),
    }),
    {
      name: 'sepet-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
      skipHydration: true,
    },
  ),
)

const subscribeHydration = (cb: () => void) => useCart.persist.onFinishHydration(cb)

/** Sepet localStorage'dan yüklendi mi? Sunucuda ve ilk çizimde false. */
export function useCartReady() {
  return useSyncExternalStore(
    subscribeHydration,
    () => useCart.persist.hasHydrated(),
    () => false,
  )
}
