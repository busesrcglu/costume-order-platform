'use client'

import Image from 'next/image'
import { useRef, useState } from 'react'

type GalleryImage = { url: string; thumb: string; alt: string }

// Ürün galerisi. Görseller dikey 2:3.
// Mobil: parmakla yatay kaydırma (scroll-snap) ve altta "1 / 4" sayacı.
// Masaüstü: solda küçük resimler, sağda büyük görsel; küçük resme tıklayınca büyük görsel değişir.
export function ProductGallery({ images, title }: { images: GalleryImage[]; title: string }) {
  const [active, setActive] = useState(0)
  const [mobileIndex, setMobileIndex] = useState(0)
  const scroller = useRef<HTMLDivElement>(null)

  if (images.length === 0) {
    return (
      <div className="flex aspect-[2/3] items-center justify-center bg-pearl text-[13px] text-muted">Görsel yok</div>
    )
  }

  const onScroll = () => {
    const el = scroller.current
    if (!el) return
    setMobileIndex(Math.round(el.scrollLeft / el.clientWidth))
  }

  const current = images[active] ?? images[0]

  return (
    <div>
      {/* Mobil */}
      <div className="lg:hidden">
        <div
          ref={scroller}
          onScroll={onScroll}
          className="-mx-4 flex snap-x snap-mandatory overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          aria-label={`${title} fotoğrafları`}
          role="region"
          tabIndex={0}
        >
          {images.map((img, i) => (
            <div key={img.url} className="relative aspect-[2/3] w-full shrink-0 snap-center bg-pearl">
              <Image
                src={img.url}
                alt={img.alt || `${title} – fotoğraf ${i + 1}`}
                fill
                sizes="100vw"
                priority={i === 0}
                className="object-cover"
              />
            </div>
          ))}
        </div>
        {images.length > 1 && (
          <div className="mt-3 flex items-center justify-center gap-1.5" aria-hidden="true">
            {images.map((img, i) => (
              <span
                key={img.url}
                className={`size-1.5 rounded-full transition-colors ${i === mobileIndex ? 'bg-ink' : 'bg-line'}`}
              />
            ))}
          </div>
        )}
      </div>

      {/* Masaüstü */}
      <div className={`hidden gap-4 lg:grid ${images.length > 1 ? 'lg:grid-cols-[80px_1fr]' : ''}`}>
        {images.length > 1 && (
          <ul className="flex flex-col gap-3">
            {images.map((img, i) => (
              <li key={img.url}>
                <button
                  type="button"
                  onClick={() => setActive(i)}
                  aria-label={`Fotoğraf ${i + 1}`}
                  aria-current={i === active}
                  className={`relative block aspect-[2/3] w-full overflow-hidden bg-pearl outline-offset-2 ${
                    i === active ? 'ring-1 ring-ink' : 'opacity-70 hover:opacity-100'
                  }`}
                >
                  <Image src={img.thumb} alt="" fill sizes="80px" className="object-cover" />
                </button>
              </li>
            ))}
          </ul>
        )}
        <div className="relative aspect-[2/3] overflow-hidden bg-pearl">
          <Image
            key={current.url}
            src={current.url}
            alt={current.alt || title}
            fill
            sizes="(min-width: 1024px) 45vw, 100vw"
            priority
            className="object-cover"
          />
        </div>
      </div>
    </div>
  )
}
