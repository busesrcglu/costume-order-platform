import type { Metadata } from 'next'
import Link from 'next/link'

export const metadata: Metadata = { title: 'Sayfa bulunamadı' }

// Türkçe 404 sayfası. Hem `notFound()` çağrıldığında (örn. olmayan kategori)
// hem de hiç eşleşmeyen adreslerde ([...rest]/page.tsx üzerinden) gösterilir.
export default function NotFound() {
  return (
    <div className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center">
      <p className="text-[13px] uppercase tracking-[0.04em] text-rose">404</p>
      <h1 className="mt-3 text-[28px] font-normal lg:text-[30px]">Aradığınız sayfa bulunamadı</h1>
      <p className="mt-4 text-[15px] leading-relaxed text-muted">
        Sayfa kaldırılmış ya da adresi değişmiş olabilir. Ana sayfadan kategorilere göz atabilir
        veya ürün arayabilirsiniz.
      </p>
      <div className="mt-8 flex flex-wrap justify-center gap-3">
        <Link
          href="/"
          className="rounded-full bg-rose px-6 py-3 text-[15px] text-white hover:bg-rose-dark"
        >
          Ana sayfaya dön
        </Link>
        <Link
          href="/ara"
          className="rounded-full border border-line px-6 py-3 text-[15px] hover:border-ink"
        >
          Ürün ara
        </Link>
      </div>
    </div>
  )
}
