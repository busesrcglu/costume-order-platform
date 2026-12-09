import Link from 'next/link'

import { CartBadge } from '@/components/CartBadge'
import { Logo } from '@/components/Logo'
import { getMenuCategories } from '@/lib/payload'

// Üst menü. Masaüstünde: solda logo, ortada kategoriler, sağda arama ve sepet.
// Mobilde kategoriler <details> ile açılan bir menüde (JavaScript gerektirmez).
// Kategoriler admin panelinden gelir ("Üst menüde göster" işaretli olanlar, "Menü sırası"na göre).
export async function Header() {
  const categories = (await getMenuCategories()).map((c) => ({
    title: c.title,
    href: `/kategori/${c.slug}`,
  }))

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-white/95 backdrop-blur">
      <div className="mx-auto grid h-16 max-w-site grid-cols-[1fr_auto_1fr] items-center gap-4 px-4 lg:h-20 lg:px-10">
        {/* Sol: mobil menü + logo */}
        <div className="flex items-center gap-2">
          <details className="group relative lg:hidden">
            <summary
              className="flex size-10 cursor-pointer list-none items-center justify-center rounded-full hover:bg-pearl [&::-webkit-details-marker]:hidden"
              aria-label="Menüyü aç"
            >
              <MenuIcon />
            </summary>
            <nav className="absolute left-0 top-12 w-64 rounded-lg border border-line bg-white p-2 shadow-lg">
              <ul>
                {categories.map((c) => (
                  <li key={c.title}>
                    <Link href={c.href} className="block rounded-md px-3 py-2.5 text-[15px] hover:bg-pearl">
                      {c.title}
                    </Link>
                  </li>
                ))}
              </ul>
            </nav>
          </details>
          <div className="hidden lg:block">
            <Logo />
          </div>
        </div>

        {/* Orta: masaüstünde kategoriler, mobilde logo */}
        <div className="flex justify-center">
          <div className="lg:hidden">
            <Logo />
          </div>
          <nav aria-label="Kategoriler" className="hidden lg:block">
            <ul className="flex items-center gap-7">
              {categories.map((c) => (
                <li key={c.title}>
                  <Link
                    href={c.href}
                    className="text-[13px] uppercase tracking-[0.04em] text-ink transition-colors hover:text-rose"
                  >
                    {c.title}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        {/* Sağ: arama ve sepet */}
        <div className="flex items-center justify-end gap-1">
          <Link href="/ara" aria-label="Ürün ara" className="flex size-10 items-center justify-center rounded-full hover:bg-pearl">
            <SearchIcon />
          </Link>
          <Link
            href="/sepet"
            aria-label="Sepet"
            className="relative flex size-10 items-center justify-center rounded-full hover:bg-pearl"
          >
            <BagIcon />
            <CartBadge />
          </Link>
        </div>
      </div>
    </header>
  )
}

function MenuIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M4 7h16M4 12h16M4 17h16" strokeLinecap="round" />
    </svg>
  )
}

function SearchIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <circle cx="11" cy="11" r="6.5" />
      <path d="m16 16 4 4" strokeLinecap="round" />
    </svg>
  )
}

function BagIcon() {
  return (
    <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      <path d="M5 8h14l-1 12H6L5 8Z" strokeLinejoin="round" />
      <path d="M9 8V7a3 3 0 0 1 6 0v1" strokeLinecap="round" />
    </svg>
  )
}
