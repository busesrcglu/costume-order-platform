import Image from 'next/image'
import Link from 'next/link'

import { ContactInfo } from '@/components/ContactInfo'
import { Logo } from '@/components/Logo'
import { FOOTER_GROUPS } from '@/collections/Pages'
import { getFooterPages, getSiteSettingsWithMedia, imageOf } from '@/lib/payload'
import { site } from '@/lib/site'

// Alt bilgi. Linkler admin'deki "Sayfalar"dan gelir (her sayfanın "Footer'daki yeri" alanı);
// iletişim bilgileri ve ETBİS karekodu Site Ayarları'ndan.
export async function Footer() {
  const [pages, settings] = await Promise.all([getFooterPages(), getSiteSettingsWithMedia()])

  const columns = FOOTER_GROUPS.filter((g) => g.value !== 'yok')
    .map((g) => ({
      title: g.label,
      links: pages.filter((p) => p.footerGroup === g.value).map((p) => ({ label: p.title, href: `/${p.slug}` })),
    }))
    .filter((c) => c.links.length > 0)

  const etbis = imageOf(settings.etbisQr, 'thumbnail')

  return (
    <footer className="mt-24 border-t border-line bg-pearl">
      <div className="mx-auto grid max-w-site gap-10 px-4 py-14 sm:grid-cols-2 lg:grid-cols-4 lg:px-10">
        <div>
          <Logo />
          <p className="mt-3 max-w-xs text-[14px] leading-relaxed text-muted">{site.tagline}</p>
          <div className="mt-5">
            <ContactInfo settings={settings} compact />
          </div>
        </div>
        {columns.map((col) => (
          <div key={col.title}>
            <h2 className="text-[13px] font-semibold uppercase tracking-[0.04em]">{col.title}</h2>
            <ul className="mt-4 space-y-2.5">
              {col.links.map((l) => (
                <li key={l.href}>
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
        <div className="mx-auto flex max-w-site items-center justify-between gap-4 px-4 py-5 lg:px-10">
          <p className="text-[12px] text-muted">
            © {new Date().getFullYear()} {site.name}. Tüm hakları saklıdır.
          </p>
          {etbis && <EtbisBadge image={etbis} href={settings.etbisUrl} />}
        </div>
      </div>
    </footer>
  )
}

function EtbisBadge({ image, href }: { image: { url: string; alt: string }; href?: string | null }) {
  const img = (
    <Image src={image.url} alt="ETBİS kayıt karekodu" width={64} height={64} className="size-16 object-contain" />
  )
  return href ? (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label="ETBİS kaydını doğrula">
      {img}
    </a>
  ) : (
    img
  )
}
