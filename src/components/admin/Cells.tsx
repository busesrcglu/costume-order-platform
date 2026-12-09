import type { DefaultServerCellComponentProps } from 'payload'

import { formatPrice } from '@/lib/format'
import { statusStyles } from '@/lib/orderAdmin'

// Admin listelerindeki özel hücreler. Stiller: src/app/(payload)/custom.scss (ks- önekli).

/** Renkli sipariş durumu rozeti */
export function OrderStatusCell({ cellData }: DefaultServerCellComponentProps) {
  const s = statusStyles[String(cellData)]
  if (!s) return <span>{String(cellData ?? '')}</span>
  return <span className={`ks-status ${s.className}`}>{s.label}</span>
}

/** "1.250,00 TL" */
export function PriceCell({ cellData }: DefaultServerCellComponentProps) {
  return typeof cellData === 'number' ? <span className="ks-nowrap">{formatPrice(cellData)}</span> : <span>–</span>
}

/** Sipariş listesi: kurum adı (varsa) ve altında müşteri adı */
export function CustomerCell({ rowData }: DefaultServerCellComponentProps) {
  const c = (rowData?.customer ?? {}) as { name?: string; institution?: string; city?: string }
  return (
    <span className="ks-customer">
      <strong>{c.institution || c.name || '–'}</strong>
      {c.institution && c.name && <span>{c.name}</span>}
      {c.city && <span>{c.city}</span>}
    </span>
  )
}

/** "Sitede göster": ✓ / – */
export function ActiveCell({ cellData }: DefaultServerCellComponentProps) {
  return cellData ? (
    <span className="ks-check" title="Sitede görünüyor">
      ✓<span className="ks-sr">Evet</span>
    </span>
  ) : (
    <span className="ks-muted" title="Siteden gizli">
      –<span className="ks-sr">Hayır</span>
    </span>
  )
}

/** Ürün listesi: kapak görseli (ilk fotoğraf) */
export async function CoverImageCell({ cellData, payload }: DefaultServerCellComponentProps) {
  const first = Array.isArray(cellData) ? cellData[0] : cellData
  if (!first) return <span className="ks-cover ks-cover--empty" />
  const media =
    typeof first === 'object'
      ? first
      : await payload.findByID({ collection: 'media', id: first, depth: 0 }).catch(() => null)
  const url = media?.sizes?.thumbnail?.url ?? media?.url
  if (!url) return <span className="ks-cover ks-cover--empty" />
  // eslint-disable-next-line @next/next/no-img-element -- admin listesinde küçük önizleme
  return <img src={url} alt="" className="ks-cover" loading="lazy" />
}
