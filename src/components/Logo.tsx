import Link from 'next/link'

import { site } from '@/lib/site'

// Geçici logo: küçük bir inci + marka adı.
// Arkadaşının logosu gelince bu bileşenin içini <Image> ile değiştireceğiz.
export function Logo() {
  return (
    <Link href="/" className="inline-flex items-center gap-2" aria-label={`${site.name} ana sayfa`}>
      {/* id'li gradient kullanmıyoruz: logo sayfada birden fazla kez (bazıları gizli) çiziliyor */}
      <svg width="22" height="22" viewBox="0 0 22 22" aria-hidden="true">
        <circle cx="11" cy="11" r="10" fill="#eadcd8" stroke="#d3bcc0" strokeWidth="1" />
        <circle cx="10" cy="9.5" r="7" fill="#f6efea" />
        <circle cx="8" cy="7" r="2.6" fill="#ffffff" />
      </svg>
      <span className="text-[22px] font-semibold tracking-tight text-rose">{site.name}</span>
    </Link>
  )
}
