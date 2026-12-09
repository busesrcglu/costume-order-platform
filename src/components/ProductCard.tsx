import Image from 'next/image'
import Link from 'next/link'

import { formatPrice } from '@/lib/format'

type Props = {
  title: string
  price: number
  ageText?: string
  href: string
  image?: { url: string; alt: string } | null
}

// Ürün kartı: dikey (2:3) görsel, ortalı başlık, altında fiyat ve yaş aralığı.
export function ProductCard({ title, price, ageText, href, image }: Props) {
  return (
    <Link href={href} className="group block">
      <div className="relative aspect-[2/3] overflow-hidden bg-pearl">
        {image ? (
          <Image
            src={image.url}
            alt={image.alt}
            fill
            sizes="(min-width: 1024px) 25vw, 50vw"
            className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
          />
        ) : (
          <div className="flex h-full items-center justify-center text-[13px] text-muted">Görsel yok</div>
        )}
      </div>
      <div className="px-2 pt-3 text-center">
        <h3 className="line-clamp-2 text-[15px] leading-snug group-hover:text-rose">{title}</h3>
        <p className="mt-1.5 text-[15px] font-bold">{formatPrice(price)}</p>
        {ageText && <p className="mt-1 text-[12px] text-muted">{ageText}</p>}
      </div>
    </Link>
  )
}
