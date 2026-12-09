import { toWhatsappNumber, formatTrPhone } from '@/lib/phone'
import type { SiteSetting } from '@/payload-types'

type Contact = Pick<SiteSetting, 'phone' | 'whatsapp' | 'email' | 'address' | 'instagram'>

// Site Ayarları > İletişim'deki bilgiler. Boş olan satır gösterilmez.
export function ContactInfo({ settings, compact = false }: { settings: Contact; compact?: boolean }) {
  const wa = toWhatsappNumber(settings.whatsapp)
  const rows = [
    settings.phone && {
      label: 'Telefon',
      value: formatTrPhone(settings.phone),
      href: `tel:+90${settings.phone.replace(/\D/g, '').replace(/^0/, '')}`,
    },
    wa && { label: 'WhatsApp', value: formatTrPhone(wa), href: `https://wa.me/${wa}` },
    settings.email && { label: 'E-posta', value: settings.email, href: `mailto:${settings.email}` },
    settings.instagram && {
      label: 'Instagram',
      value: `@${settings.instagram.replace(/^@/, '')}`,
      href: `https://instagram.com/${settings.instagram.replace(/^@/, '')}`,
    },
    settings.address && { label: 'Adres', value: settings.address },
  ].filter(Boolean) as { label: string; value: string; href?: string }[]

  if (rows.length === 0) return null

  return (
    <dl className={compact ? 'space-y-2 text-[14px]' : 'space-y-4 text-[15px]'}>
      {rows.map((r) => (
        <div key={r.label}>
          <dt className={compact ? 'sr-only' : 'text-[13px] uppercase tracking-[0.04em] text-muted'}>{r.label}</dt>
          <dd className="whitespace-pre-line">
            {r.href ? (
              <a
                href={r.href}
                className={compact ? 'text-muted hover:text-rose' : 'text-rose underline underline-offset-2'}
                {...(r.href.startsWith('http') ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
              >
                {compact && r.label !== 'Adres' ? `${r.label}: ${r.value}` : r.value}
              </a>
            ) : (
              <span className={compact ? 'text-muted' : ''}>{r.value}</span>
            )}
          </dd>
        </div>
      ))}
    </dl>
  )
}
