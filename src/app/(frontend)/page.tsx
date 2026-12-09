import { ProductCard } from '@/components/ProductCard'
import { ageSummary } from '@/lib/ages'
import { getFeaturedProducts, imageOf } from '@/lib/payload'

// GEÇİCİ ana sayfa: öne çıkan ürünleri veritabanından listeler.
// Gün 4'te kategori kutuları ve tanıtım alanlarıyla gerçek ana sayfaya dönüşecek.
export default async function HomePage() {
  const products = await getFeaturedProducts(8)

  return (
    <div className="mx-auto max-w-site px-4 lg:px-10">
      <h1 className="mt-10 text-center text-[28px] font-normal lg:text-[30px]">Öne Çıkan Kostümler</h1>

      {products.length === 0 ? (
        <p className="mt-10 text-center text-muted">Henüz ürün eklenmedi.</p>
      ) : (
        <ul className="mt-10 grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-7">
          {products.map((p) => (
            <li key={p.id}>
              <ProductCard
                title={p.title}
                price={p.price}
                ageText={ageSummary(p.ages)}
                href={`/urun/${p.slug}`}
                image={imageOf(p.images?.[0], 'card')}
              />
            </li>
          ))}
        </ul>
      )}
    </div>
  )
}
