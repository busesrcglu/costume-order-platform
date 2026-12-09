/**
 * Sabit sayfaların TASLAK metinlerini ekler:
 *
 *   pnpm seed:pages
 *
 * Sadece olmayan sayfaları ekler; var olan sayfaya (aynı URL adı) dokunmaz. Yani admin'de
 * düzenlenmiş bir metnin üstüne yazmaz, güvenle tekrar çalıştırılabilir.
 *
 * [Köşeli parantez] içindekiler doldurulacak yerler.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

const payload = await getPayload({ config })
const context = { disableRevalidate: true }

// --- Lexical zengin metin yardımcıları ------------------------------------------
type Node = Record<string, unknown>
const text = (t: string, bold = false): Node => ({
  type: 'text',
  text: t,
  format: bold ? 1 : 0,
  detail: 0,
  mode: 'normal',
  style: '',
  version: 1,
})
const base = { format: '', indent: 0, version: 1, direction: 'ltr' }
const p = (t: string): Node => ({ ...base, type: 'paragraph', textFormat: 0, children: [text(t)] })
const h = (t: string): Node => ({ ...base, type: 'heading', tag: 'h2', children: [text(t)] })
const draft = (): Node => ({
  ...base,
  type: 'paragraph',
  textFormat: 1,
  children: [text('TASLAK: [Köşeli parantez] içindeki yerler yayından önce doldurulacak.', true)],
})
const doc = (...children: Node[]) => ({ root: { ...base, type: 'root', children } })

// --- Sayfalar -------------------------------------------------------------------
type Group = 'kurumsal' | 'siparis' | 'yok'
const pages: {
  title: string
  slug: string
  footerGroup: Group
  footerOrder: number
  showContactInfo?: boolean
  content: ReturnType<typeof doc>
}[] = [
  {
    title: 'Hakkımızda',
    slug: 'hakkimizda',
    footerGroup: 'kurumsal',
    footerOrder: 1,
    content: doc(
      draft(),
      p(
        'Okul ve kreş gösterileri, 23 Nisan ve milli bayramlar için çocuk gösteri kostümleri hazırlıyoruz. Kostümlerimiz siparişe özel dikilir; her yaş grubu için ayrı ölçüyle çalışırız.',
      ),
      p('[Atölyenin hikâyesi, kaç yıldır çalıştığı, hangi okullarla çalıştığı buraya yazılacak.]'),
    ),
  },
  {
    title: 'İletişim',
    slug: 'iletisim',
    footerGroup: 'kurumsal',
    footerOrder: 2,
    showContactInfo: true,
    content: doc(
      p(
        'Sipariş, beden ve teslimat sorularınız için bize telefonla veya WhatsApp üzerinden ulaşabilirsiniz. Toplu siparişlerde okul veya kurum adını belirtmeniz işimizi kolaylaştırır.',
      ),
    ),
  },
  {
    title: 'Sipariş Nasıl Verilir?',
    slug: 'siparis-nasil-verilir',
    footerGroup: 'siparis',
    footerOrder: 1,
    content: doc(
      h('1. Kostümü ve yaşları seçin'),
      p(
        'Ürün sayfasında her yaş grubu için ayrı adet girin. Örneğin bir sınıf için 3-4 yaştan 12, 4-5 yaştan 8 adet. Farklı kostümleri aynı sepette birleştirebilirsiniz.',
      ),
      h('2. Sipariş talebini gönderin'),
      p(
        'Sepet tutarı minimum sipariş tutarına ulaşınca iletişim ve teslimat bilgilerinizi yazıp talebinizi gönderin. Sitede ödeme alınmaz, kart bilgisi istenmez.',
      ),
      h('3. Sizi arayalım'),
      p(
        'Siparişinizi telefonla teyit eder, ödemeyi ve teslimat tarihini birlikte planlarız. Kostümler siparişe özel dikildiği için hazırlanma süresi ürün sayfasında yazar.',
      ),
    ),
  },
  {
    title: 'Sıkça Sorulan Sorular',
    slug: 'sss',
    footerGroup: 'siparis',
    footerOrder: 2,
    content: doc(
      draft(),
      h('Fiyat yaşa göre değişiyor mu?'),
      p('Hayır. Bir kostümün fiyatı bütün yaş grupları için aynıdır.'),
      h('Minimum sipariş tutarı var mı?'),
      p('Evet. Minimum tutar sitenin en üstündeki şeritte ve sepet sayfasında yazar.'),
      h('Ödemeyi nasıl yapacağım?'),
      p('Sitede ödeme alınmaz. Siparişinizi aldıktan sonra sizi arar, ödemeyi birlikte planlarız. [Ödeme yöntemleri yazılacak.]'),
      h('Kostümler ne zaman hazır olur?'),
      p('Kostümler siparişe özel dikilir. Her ürünün hazırlanma süresi ürün sayfasında yazar.'),
      h('Kargo ücreti ne kadar?'),
      p('[Kargo bilgileri belli olunca yazılacak.]'),
    ),
  },
]

for (const page of pages) {
  const existing = await payload.count({ collection: 'pages', where: { slug: { equals: page.slug } } })
  if (existing.totalDocs > 0) {
    payload.logger.info(`Zaten var, atlandı: /${page.slug}`)
    continue
  }
  await payload.create({ context, collection: 'pages', data: page as never })
  payload.logger.info(`Sayfa eklendi: /${page.slug}`)
}

payload.logger.info('Sayfalar hazır.')
process.exit(0)
