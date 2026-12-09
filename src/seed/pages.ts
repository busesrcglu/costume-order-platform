/**
 * Sabit sayfaların TASLAK metinlerini ekler:
 *
 *   pnpm seed:pages
 *
 * Sadece olmayan sayfaları ekler; var olan sayfaya (aynı URL adı) dokunmaz. Yani admin'de
 * düzenlenmiş bir metnin üstüne yazmaz, güvenle tekrar çalıştırılabilir.
 *
 * Yasal metinleri arkadaşının avukatı verecek. [Köşeli parantez] içindekiler doldurulacak yerler.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { legalLinks } from '../lib/site'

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
const ul = (items: string[]): Node => ({
  ...base,
  type: 'list',
  listType: 'bullet',
  tag: 'ul',
  start: 1,
  children: items.map((t, i) => ({ ...base, type: 'listitem', value: i + 1, children: [text(t)] })),
})
const draft = (): Node => ({
  ...base,
  type: 'paragraph',
  textFormat: 1,
  children: [text('TASLAK: Bu metin henüz avukat onayından geçmedi; yayından önce değiştirilecek.', true)],
})
const doc = (...children: Node[]) => ({ root: { ...base, type: 'root', children } })

// --- Sayfalar -------------------------------------------------------------------
type Group = 'kurumsal' | 'siparis' | 'yasal' | 'yok'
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
  {
    title: legalLinks.preInfo.label,
    slug: legalLinks.preInfo.href.slice(1),
    footerGroup: 'yasal',
    footerOrder: 1,
    content: doc(
      draft(),
      h('Satıcı bilgileri'),
      ul(['Unvan: [Şirket unvanı]', 'Adres: [Adres]', 'Telefon: [Telefon]', 'E-posta: [E-posta]', 'MERSİS / Vergi no: [...]']),
      h('Ürün ve fiyat'),
      p('Siparişe konu ürünler, adetleri ve KDV dahil fiyatları sipariş özetinde gösterilir.'),
      h('Ödeme ve teslimat'),
      p('Sitede ödeme alınmaz. [Ödeme yöntemi, teslimat şekli ve süresi yazılacak.]'),
      h('Cayma hakkı'),
      p('[İade ve Cayma Koşulları sayfasına göre yazılacak.]'),
      p(
        '[Avukata not: Ön bilgilendirme formunun sipariş öncesinde siparişe özel bilgilerle (ürün, adet, toplam tutar) gösterilmesi gerekip gerekmediği değerlendirilmeli.]',
      ),
    ),
  },
  {
    title: legalLinks.contract.label,
    slug: legalLinks.contract.href.slice(1),
    footerGroup: 'yasal',
    footerOrder: 2,
    content: doc(
      draft(),
      h('Taraflar'),
      p('[Satıcı ve alıcı bilgileri]'),
      h('Sözleşmenin konusu'),
      p('[Siparişe konu ürünlerin satışı ve teslimi]'),
      h('Ödeme, teslimat ve cayma hakkı'),
      p('[Avukat tarafından yazılacak]'),
      h('Uyuşmazlıkların çözümü'),
      p('[Tüketici hakem heyetleri ve tüketici mahkemeleri]'),
    ),
  },
  {
    title: legalLinks.kvkk.label,
    slug: legalLinks.kvkk.href.slice(1),
    footerGroup: 'yasal',
    footerOrder: 3,
    content: doc(
      draft(),
      h('Veri sorumlusu'),
      p('[Şirket unvanı ve adresi]'),
      h('İşlenen kişisel veriler'),
      ul([
        'Ad soyad, cep telefonu, e-posta (isteğe bağlı)',
        'Kurum / okul adı (isteğe bağlı)',
        'İl, ilçe ve teslimat adresi',
        'Sipariş notu, sipariş içeriği ve tutarı',
        'Sözleşme ve aydınlatma metni onay zamanları',
      ]),
      h('İşleme amaçları'),
      ul([
        'Sipariş talebinin alınması ve sizinle iletişim kurulması',
        'Siparişin hazırlanması ve teslim edilmesi',
        'Yasal yükümlülüklerin yerine getirilmesi',
      ]),
      h('Saklama ve aktarım'),
      p(
        'Veriler Türkiye\'deki sunucularda saklanır ve yurt dışına aktarılmaz. Teslimat için kargo firmasıyla paylaşılır: [kargo firması]. Saklama süresi: [süre].',
      ),
      p(
        'Kötüye kullanımı önlemek için sipariş formunda IP adresinize göre kısa süreli bir sınır uygulanır; IP adresi kaydedilmez.',
      ),
      p(
        '[Avukata not: Yönetici, müşteriye WhatsApp üzerinden de yazabilir (müşterinin telefon numarasıyla). Bunun metinde nasıl belirtileceği değerlendirilmeli. Ayrıca hukuki sebepler (KVKK md. 5) yazılmalı.]',
      ),
      h('Haklarınız'),
      p(
        'KVKK md. 11 kapsamındaki haklarınız için (bilgi talep etme, düzeltme, silme vb.) [başvuru adresi / e-posta] üzerinden bize ulaşabilirsiniz.',
      ),
    ),
  },
  {
    title: 'Çerez Politikası',
    slug: 'cerez-politikasi',
    footerGroup: 'yasal',
    footerOrder: 4,
    content: doc(
      draft(),
      p('Bu sitede reklam, analiz veya takip amaçlı çerez ya da üçüncü taraf kod kullanılmaz.'),
      h('Sepet'),
      p(
        'Sepetinize eklediğiniz ürünler, tarayıcınızın yerel depolama alanında ("sepet-v1" adıyla) yalnızca sizin cihazınızda tutulur. Siparişi gönderdiğinizde sepet içeriği siparişle birlikte iletilir ve sepet temizlenir. Sepeti dilediğiniz zaman boşaltabilir veya tarayıcı ayarlarından silebilirsiniz.',
      ),
      h('Yönetim paneli'),
      p('Yönetim paneline giriş yapan çalışanlarımız için oturum çerezi kullanılır. Site ziyaretçileri için bu çerez oluşmaz.'),
      p(
        'Yalnızca sitenin çalışması için zorunlu bu kayıtlar kullanıldığından çerez onay penceresi gösterilmez. [Avukat onayı bekleniyor.]',
      ),
    ),
  },
  {
    title: 'İade ve Cayma Koşulları',
    slug: 'iade-ve-cayma',
    footerGroup: 'yasal',
    footerOrder: 5,
    content: doc(
      draft(),
      p('[İade ve cayma koşulları avukat tarafından yazılacak.]'),
      p(
        '[Avukata not: Kostümler siparişe göre dikiliyor. Mesafeli Sözleşmeler Yönetmeliği md. 15 kapsamındaki "tüketicinin istekleri veya kişisel ihtiyaçları doğrultusunda hazırlanan mallar" istisnasının bu ürünlere uygulanıp uygulanmadığı değerlendirilmeli.]',
      ),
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
