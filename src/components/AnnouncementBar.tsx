import { formatPriceShort } from '@/lib/format'
import { getSiteSettings } from '@/lib/payload'

// Metinler admin panelindeki Site Ayarları > Duyuru şeridi'nden gelir.
export async function AnnouncementBar() {
  const settings = await getSiteSettings()

  return (
    <div className="bg-blush text-ink">
      <p className="mx-auto max-w-site px-4 py-2 text-center text-[13px] leading-snug">
        Minimum sipariş tutarı <strong className="font-semibold">{formatPriceShort(settings.minOrderTotal)}</strong>
        {settings.announcement && (
          <span className="hidden sm:inline">
            <span aria-hidden="true" className="mx-2 text-muted">
              ·
            </span>
            {settings.announcement}
          </span>
        )}
      </p>
    </div>
  )
}
