import type { Metadata } from 'next'
import Link from 'next/link'

import { getSiteSettings } from '@/lib/payload'
import { formatTrPhone } from '@/lib/phone'

export const metadata: Metadata = { title: 'Siparişiniz alındı', robots: { index: false, follow: false } }

type Props = { searchParams: Promise<{ no?: string | string[] }> }

// Sipariş numarası adresten gelir (?no=2026-0001). Sayfa sadece numarayı gösterir;
// sipariş bilgisi okumaz (adresi tahmin eden biri başkasının siparişini göremez).
export default async function ThankYouPage({ searchParams }: Props) {
  const raw = (await searchParams).no
  const no = typeof raw === 'string' && /^\d{4}-\d{1,6}$/.test(raw) ? raw : null
  const settings = await getSiteSettings()

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-20 text-center">
      <span
        aria-hidden="true"
        className="flex size-14 items-center justify-center rounded-full bg-blush text-[26px] text-rose-dark"
      >
        ✓
      </span>
      <h1 className="mt-6 text-[28px] font-normal lg:text-[30px]">Siparişiniz alındı</h1>
      <p className="mt-4 text-[16px] leading-relaxed">En kısa sürede sizi arayacağız.</p>
      {no && (
        <p className="mt-6 rounded-lg bg-pearl px-6 py-4 text-[15px]">
          Sipariş numaranız: <strong className="font-semibold tabular-nums">{no}</strong>
          <span className="mt-1 block text-[13px] text-muted">Bizimle görüşürken bu numarayı söyleyebilirsiniz.</span>
        </p>
      )}
      {settings.phone && (
        <p className="mt-6 text-[14px] text-muted">
          Sorunuz olursa:{' '}
          <a href={`tel:${settings.phone.replace(/[^\d+]/g, '')}`} className="font-semibold text-rose underline">
            {formatTrPhone(settings.phone)}
          </a>
        </p>
      )}
      <Link href="/" className="mt-10 rounded-full border border-line px-6 py-3 text-[15px] hover:border-ink">
        Ana sayfaya dön
      </Link>
    </div>
  )
}
