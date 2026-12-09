'use client'

import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'

import { type CartItem, mergeCartItems } from '@/lib/cartItems'

// Sepet tarayıcıda (localStorage) tutulur; üyelik yok. Anahtar sürümlü: kalem yapısı değişirse
// 'sepet-v2' yapıp eski sepeti yok sayarız.
type CartState = {
  items: CartItem[]
  addItems: (items: CartItem[]) => void
}

export const useCart = create<CartState>()(
  persist(
    (set) => ({
      items: [],
      addItems: (incoming) => set((s) => ({ items: mergeCartItems(s.items, incoming) })),
    }),
    {
      name: 'sepet-v1',
      storage: createJSONStorage(() => localStorage),
      partialize: (s) => ({ items: s.items }),
    },
  ),
)
