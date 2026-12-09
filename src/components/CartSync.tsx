'use client'

import { useEffect } from 'react'

import { useCart } from '@/lib/cart'

// Sepeti sayfa açıldıktan sonra localStorage'dan yükler (bkz. src/lib/cart.ts).
// Başka sekmede sepet değişirse bu sekmeyi de günceller. Ekrana bir şey çizmez.
export function CartSync() {
  useEffect(() => {
    void useCart.persist.rehydrate()
    const onStorage = (e: StorageEvent) => {
      if (e.key === useCart.persist.getOptions().name) void useCart.persist.rehydrate()
    }
    window.addEventListener('storage', onStorage)
    return () => window.removeEventListener('storage', onStorage)
  }, [])
  return null
}
