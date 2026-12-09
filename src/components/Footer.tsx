import Link from 'next/link'

import { Logo } from '@/components/Logo'
import { site } from '@/lib/site'

// Alt bilgi. Yasal sayfaların linkleri Gün 8'de gerçek sayfalara bağlanacak.
const columns = [
  {
    title: 'Kurumsal',
    links: [
      { label: 'Hakkımızda', href: '#' },
      { label: 'İletişim', href: '#' },
    ],
  },
  {
    title: 'Sipariş',
    links: [
      { label: 'Sipariş Nasıl Verilir?', href: '#' },
      { label: 'Sıkça Sorulan Sorular', href: '#' },
    ],
  },
  {
    title: 'Yasal',
    links: [
      { label: 'Mesafeli Satış Sözleşmesi', href: '#' },
      { label: 'Ön Bilgilendirme Formu', href: '#' },
      { label: 'KVKK Aydınlatma Metni', href: '#' },
      { label: 'İade ve Cayma Koşulları', href: '#' },
    ],
  },
]

export function Footer() {
  return (
    <footer className="mt-24 border-t border-line bg-pearl">
      <div className="mx-auto grid max-w-site gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-muted">{site.tagline}</p>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.04em]">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.label}>
                  <Link href={l.href} className="text-[14px] text-muted hover:text-rose">
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-site px-4 py-5 text-[12px] text-muted lg:px-10">
          © {new Date().getFullYear()} {site.name}. Tüm hakları saklıdır.
          {/* ETBİS kaydı tamamlanınca karekodu buraya eklenecek */}
        </p>
      </div>
    </footer>
  )
}
