import { ProductCard } from '@/components/ProductCard'
import { ageSummary } from '@/lib/ages'
import { imageOf, type ProductCardDoc } from '@/lib/payload'

// Ürün ızgarası: mobilde 2, masaüstünde 4 sütun.
export function ProductGrid({ products }: { products: ProductCardDoc[] }) {
  return (
    <ul className="grid grid-cols-2 gap-x-4 gap-y-10 lg:grid-cols-4 lg:gap-x-7">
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
  )
}
