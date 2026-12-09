import type { Metadata } from 'next'

import { CartView } from '@/components/CartView'
import { getSiteSettings } from '@/lib/payload'

export const metadata: Metadata = { title: 'Sepet', robots: { index: false, follow: true } }

export default async function CartPage() {
  const settings = await getSiteSettings()
  return (
    <div className="mx-auto max-w-site px-4 lg:px-10">
      <h1 className="mt-10 text-center text-[28px] font-normal lg:text-[30px]">Sepet</h1>
      <CartView minOrderTotal={settings.minOrderTotal} />
    </div>
  )
}
