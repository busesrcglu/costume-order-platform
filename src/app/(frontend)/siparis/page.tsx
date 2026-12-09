import type { Metadata } from 'next'

import { CheckoutForm } from '@/components/CheckoutForm'
import { getSiteSettings } from '@/lib/payload'

export const metadata: Metadata = { title: 'Siparişi tamamla', robots: { index: false, follow: false } }

export default async function CheckoutPage() {
  const settings = await getSiteSettings()
  return (
    <div className="mx-auto max-w-site px-4 lg:px-10">
      <h1 className="mt-10 text-center text-[28px] font-normal lg:text-[30px]">Siparişi tamamla</h1>
      <CheckoutForm minOrderTotal={settings.minOrderTotal} />
    </div>
  )
}
