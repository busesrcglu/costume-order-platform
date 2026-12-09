import Image from 'next/image'
import Link from 'next/link'

import { imageOf } from '@/lib/payload'
import type { Media } from '@/payload-types'

type Tile = { id: number; title: string; slug?: string | null; image?: number | Media | null }

// Ana sayfadaki kategori kutuları. Kapak görseli varsa görselin üstünde, yoksa
// inci zemin üstünde kategori adı yazar. Mobilde 2, tablette ve masaüstünde 3 sütun.
export function CategoryTiles({ categories }: { categories: Tile[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:gap-6">
      {categories.map((c) => {
        const image = imageOf(c.image, 'card')
        return (
          <li key={c.id}>
            <Link
              href={`/kategori/${c.slug}`}
              className="group relative flex aspect-[4/5] items-end justify-center overflow-hidden bg-pearl sm:aspect-[4/3]"
            >
              {image ? (
                <>
                  <Image
                    src={image.url}
                    alt=""
                    fill
                    sizes="(min-width: 640px) 33vw, 50vw"
                    className="object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                  />
                  <span className="relative mb-4 rounded-full bg-white/95 px-4 py-2 text-center text-[13px] uppercase tracking-[0.04em] text-ink group-hover:text-rose lg:mb-6">
                    {c.title}
                  </span>
                </>
              ) : (
                <span className="absolute inset-0 flex items-center justify-center p-4 text-center text-[15px] uppercase tracking-[0.04em] text-ink group-hover:text-rose lg:text-[17px]">
                  {c.title}
                </span>
              )}
            </Link>
          </li>
        )
      })}
    </ul>
  )
}
