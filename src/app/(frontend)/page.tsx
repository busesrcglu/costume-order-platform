import { CategoryTiles } from '@/components/CategoryTiles'
import { HowToOrder } from '@/components/HowToOrder'
import { ProductGrid } from '@/components/ProductGrid'
import { getFeaturedProducts, getHomeCategories, getSiteSettings } from '@/lib/payload'
import { site } from '@/lib/site'

// Ana sayfa: kategori kutuları, öne çıkan ürünler ve "Nasıl sipariş verilir" şeridi.
// İçerik admin'den gelir; kayıt yapılınca sayfa anında yenilenir (src/hooks/revalidateSite.ts).
export default async function HomePage() {
  const [categories, products, settings] = await Promise.all([
    getHomeCategories(),
    getFeaturedProducts(8),
    getSiteSettings(),
  ])

  return (
    <>
      <div className="mx-auto max-w-site px-4 lg:px-10">
        <header className="mt-10 text-center lg:mt-14">
          <h1 className="text-[28px] font-normal lg:text-[30px]">{site.tagline}</h1>
          <p className="mx-auto mt-3 max-w-xl text-[15px] leading-relaxed text-muted">
            Okul ve kreş gösterileri için siparişe özel dikilen kostümler. Toplu siparişte her yaş
            için ayrı adet.
          </p>
        </header>

        {categories.length > 0 && (
          <section aria-labelledby="kategoriler" className="mt-10 lg:mt-12">
            <h2 id="kategoriler" className="sr-only">
              Kategoriler
            </h2>
            <CategoryTiles categories={categories} />
          </section>
        )}
      </div>

      <div className="mt-16 lg:mt-20">
        <HowToOrder
          minOrderTotal={settings.minOrderTotal}
          productionTime={settings.defaultProductionTime}
        />
      </div>

      <section
        aria-labelledby="one-cikanlar"
        className="mx-auto mt-16 max-w-site px-4 lg:mt-20 lg:px-10"
      >
        <h2 id="one-cikanlar" className="text-center text-[22px] font-normal lg:text-[24px]">
          Öne Çıkan Kostümler
        </h2>
        <div className="mt-10">
          {products.length === 0 ? (
            <p className="text-center text-muted">Henüz ürün eklenmedi.</p>
          ) : (
            <ProductGrid products={products} />
          )}
        </div>
      </section>
    </>
  )
}
