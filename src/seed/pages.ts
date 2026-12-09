/**
 * Sabit sayfaların taslak metinlerini ekler:
 *
 *   pnpm seed:pages
 *
 * Sadece olmayan sayfaları ekler; var olan sayfaya (aynı URL adı) dokunmaz. Yani admin'de
 * düzenlenmiş bir metnin üstüne yazmaz, güvenle tekrar çalıştırılabilir.
 *
 * Yasal sayfaların yapısı referans sitedeki sayfalardan esinlendi, metinler bu işe göre özgün yazıldı:
 * sitede ödeme yok, sözleşme telefonla teyitte kurulur, ürünler siparişe göre dikilir, kargo Yurtiçi Kargo.
 * [Köşeli parantez] içindekiler satıcının dolduracağı bilgiler (unvan, adres, vergi no...).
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
/** Kalın etiketli paragraf: "Etiket: açıklama" */
const pl = (label: string, t: string): Node => ({
  ...base,
  type: 'paragraph',
  textFormat: 0,
  children: [text(`${label}: `, true), text(t)],
})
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
  children: [text('TASLAK: [Köşeli parantez] içindeki bilgiler yayından önce doldurulacak.', true)],
})
const doc = (...children: Node[]) => ({ root: { ...base, type: 'root', children } })

// Satıcı bilgileri birkaç yasal metinde aynı şekilde geçer
const sellerInfo = (): Node =>
  ul([
    'Unvan: [Satıcının ticari unvanı / ad soyadı]',
    'Adres: [Açık adres]',
    'Telefon: [Telefon]',
    'E-posta: [E-posta]',
    'Vergi dairesi ve numarası: [...]',
    'MERSİS numarası: [Varsa]',
  ])
const CARRIER = 'Yurtiçi Kargo'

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
  // ============================== KURUMSAL ==============================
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
      p(
        'Toplu siparişlerde sınıfın yaş dağılımına göre adet girmeniz yeterli. Siparişinizi aldıktan sonra sizi arar, ayrıntıları birlikte netleştiririz.',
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

  // ============================== SİPARİŞ ==============================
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
        'Siparişinizi telefonla teyit eder, teslimat tarihini birlikte planlarız. Sipariş, bu teyitten sonra kesinleşir. Kostümler siparişe özel dikildiği için hazırlanma süresi ürün sayfasında yazar.',
      ),
      h('4. Kargoya verelim'),
      p(
        `Kostümler hazırlanınca ${CARRIER} ile gönderilir ve takip numarası size iletilir. Ayrıntılar için Teslimat ve Kargo sayfasına bakabilirsiniz.`,
      ),
    ),
  },
  {
    title: 'Teslimat ve Kargo',
    slug: 'teslimat-ve-kargo',
    footerGroup: 'siparis',
    footerOrder: 2,
    content: doc(
      h('Hazırlanma süresi'),
      p(
        'Kostümler stoktan değil, siparişe göre dikilir. Her ürünün hazırlanma süresi ürün sayfasında yazar. Süre, siparişinizin telefonla teyit edildiği günden itibaren başlar.',
      ),
      p(
        'Gösteri tarihiniz yaklaşıyorsa siparişi erken vermenizi ve tarihi sipariş notuna yazmanızı öneririz; mümkünse üretimi buna göre planlarız.',
      ),
      h('Kargo firması'),
      p(
        `Siparişler anlaşmalı kargo firmamız ${CARRIER} ile gönderilir. Kargoya verildiğinde takip numarası telefonla, WhatsApp üzerinden veya e-postayla size iletilir.`,
      ),
      h('Kargo ücreti'),
      p('Kargo ücretsizdir; gönderim ücretini biz karşılarız. Sitede gördüğünüz toplam tutara ayrıca kargo ücreti eklenmez.'),
      h('Toplu siparişler'),
      p(
        'Toplu siparişler kural olarak tek seferde ve tek adrese gönderilir. Farklı adreslere ya da parça parça gönderim gerekiyorsa sipariş notuna yazın veya teyit görüşmesinde belirtin.',
      ),
      h('Teslim alırken'),
      ul([
        'Paketi kargo görevlisinin yanında kontrol edin.',
        'Paket hasarlı, ezik veya ıslaksa teslim almadan önce görevliye hasar tespit tutanağı tutturun.',
        'Tutanak tutulmadan teslim alınan hasarlı paketlerde de bize ulaşın; birlikte çözüm ararız.',
      ]),
      h('Yasal teslim süresi'),
      p(
        'Siparişiniz, sözleşmenin kurulduğu tarihten itibaren en geç 30 gün içinde teslim edilir. Bu süre içinde teslim edemeyeceğimizi öngörürsek sizi önceden bilgilendiririz.',
      ),
    ),
  },
  {
    title: 'Sıkça Sorulan Sorular',
    slug: 'sss',
    footerGroup: 'siparis',
    footerOrder: 3,
    content: doc(
      h('Fiyat yaşa göre değişiyor mu?'),
      p('Hayır. Bir kostümün fiyatı bütün yaş grupları için aynıdır.'),
      h('Minimum sipariş tutarı var mı?'),
      p('Evet. Minimum tutar sitenin en üstündeki şeritte ve sepet sayfasında yazar.'),
      h('Sitede ödeme yapılıyor mu?'),
      p(
        'Hayır. Site yalnızca ürünleri incelemeniz ve sipariş talebi göndermeniz içindir; kart bilgisi istenmez. Talebiniz bize ulaşınca sizi arayıp siparişi teyit ederiz.',
      ),
      h('Sizden kart bilgisi istenir mi?'),
      p(
        'Hayır. Sizden hiçbir zaman kart numarası, kart şifresi veya SMS doğrulama kodu istemeyiz. Böyle bir mesaj alırsanız bizi bu sitedeki telefon numarasından arayın.',
      ),
      h('Kargo ücreti var mı?'),
      p('Hayır, kargo ücretsizdir. Gönderim ücretini biz karşılarız.'),
      h('Kostümler ne zaman hazır olur?'),
      p('Kostümler siparişe özel dikilir. Her ürünün hazırlanma süresi ürün sayfasında yazar.'),
      h('Hangi kargo firmasıyla gönderiyorsunuz?'),
      p(`Siparişler ${CARRIER} ile gönderilir. Kargoya verildiğinde takip numarası size iletilir.`),
      h('Siparişten sonra değişiklik yapabilir miyim?'),
      p(
        'Üretime başlamadan önce adet veya yaş değişikliği yapılabilir. Teyit görüşmesinde ya da hemen sonra bize ulaşmanız yeterli.',
      ),
      h('İade edebilir miyim?'),
      p('İade ve cayma koşulları İade ve Cayma sayfasında anlatılıyor.'),
    ),
  },
  // ============================== YASAL ==============================
  {
    title: legalLinks.preInfo.label,
    slug: legalLinks.preInfo.href.slice(1),
    footerGroup: 'yasal',
    footerOrder: 1,
    content: doc(
      draft(),
      p(
        'Bu form, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği uyarınca, sipariş talebinizi göndermeden önce sizi bilgilendirmek için hazırlanmıştır.',
      ),
      h('1. Satıcı bilgileri'),
      sellerInfo(),
      h('2. Ürünler, adetler ve fiyat'),
      p(
        'Siparişe konu ürünler, yaş grupları, adetler, birim fiyatlar ve toplam tutar, sipariş formunun yanındaki "Siparişiniz" özetinde gösterilir; bu özet formun ayrılmaz parçasıdır.',
      ),
      p(
        'Fiyatlar Türk lirası ve KDV dahildir. Fiyat, ürünün bütün yaş grupları için aynıdır. Kargo ücreti Satıcı tarafından karşılanır; Alıcı’dan ayrıca kargo ücreti alınmaz.',
      ),
      h('3. Siparişin kesinleşmesi'),
      p(
        'Sitede ödeme alınmaz. Gönderdiğiniz form bir sipariş talebidir. Satıcı sizi telefonla arayarak siparişi teyit eder; sözleşme, bu teyit ile kurulur.',
      ),
      p('Satıcı, sözleşme kurulduktan sonra sipariş ve sözleşme bilgilerini size e-posta veya WhatsApp üzerinden yazılı olarak iletir.'),
      h('4. Teslimat'),
      p(
        `Ürünler siparişe özel dikilir; hazırlanma süresi ürün sayfasında yazar. Ürünler ${CARRIER} ile sipariş formunda belirttiğiniz adrese gönderilir. Teslimat, sözleşmenin kurulmasından itibaren en geç 30 gün içinde yapılır.`,
      ),
      h('5. Cayma hakkı'),
      p(
        'Teslim tarihinden itibaren 14 gün içinde gerekçe göstermeden cayma hakkınız vardır. Size özel kişiselleştirilen ürünlerde (isim yazdırma, özel ölçü, renk veya model değişikliği gibi) cayma hakkı yoktur. Koşullar ve süreç İade ve Cayma sayfasında anlatılır.',
      ),
      h('6. Şikâyet ve itiraz'),
      p(
        'Şikâyetlerinizi yukarıdaki iletişim bilgilerinden iletebilirsiniz. Uyuşmazlıklarda, Ticaret Bakanlığınca her yıl ilan edilen parasal sınırlar içinde yerleşim yerinizdeki veya işlemin yapıldığı yerdeki tüketici hakem heyetine, bu sınırların üstünde tüketici mahkemesine başvurabilirsiniz.',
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
      h('Madde 1. Taraflar'),
      pl('Satıcı', 'Aşağıda bilgileri yer alan işletme.'),
      sellerInfo(),
      pl(
        'Alıcı',
        'Sipariş formunda adı, telefonu ve teslimat adresi yer alan kişi veya kurum. Alıcı bilgileri sipariş kaydında saklanır.',
      ),
      h('Madde 2. Konu'),
      p(
        'Bu sözleşme, Alıcı’nın Satıcı’ya ait internet sitesi üzerinden sipariş talebinde bulunduğu ve Satıcı’nın telefonla teyit ettiği ürünlerin satışı ve teslimi ile ilgili tarafların hak ve yükümlülüklerini, 6502 sayılı Tüketicinin Korunması Hakkında Kanun ve Mesafeli Sözleşmeler Yönetmeliği hükümlerine göre düzenler.',
      ),
      h('Madde 3. Sözleşme konusu ürünler'),
      p(
        'Ürünlerin adı, kodu, yaş grupları, adetleri, birim fiyatları ve KDV dahil toplam tutar, sipariş talebinde ve Satıcı’nın teyitten sonra Alıcı’ya ilettiği sipariş özetinde belirtildiği gibidir. Kargo ücreti Satıcı’ya aittir.',
      ),
      h('Madde 4. Sözleşmenin kurulması'),
      p(
        'Sitedeki form bir sipariş talebidir. Sözleşme, Satıcı’nın talebi telefonla teyit etmesi ve Alıcı’nın bu teyidi kabul etmesiyle kurulur. Teyit edilmeyen talepler için sözleşme kurulmaz ve hiçbir ödeme yükümlülüğü doğmaz.',
      ),
      p(
        'Alıcı, sipariş talebini göndermeden önce Ön Bilgilendirme Formu’nu okuduğunu ve onayladığını kabul eder. Satıcı, sözleşme kurulduktan sonra sipariş ve sözleşme bilgilerini Alıcı’ya e-posta veya WhatsApp ile yazılı olarak iletir.',
      ),
      h('Madde 5. Ödeme'),
      p(
        'Sitede ödeme alınmaz; ödemeye ilişkin hiçbir işlem site üzerinden yapılmaz. Satıcı, Alıcı’dan kart numarası, kart şifresi veya doğrulama kodu istemez.',
      ),
      h('Madde 6. Teslimat'),
      p(
        `Ürünler siparişe özel dikilir ve ürün sayfasında belirtilen hazırlanma süresi sonunda ${CARRIER} ile Alıcı’nın bildirdiği adrese gönderilir. Teslimat, sözleşmenin kurulmasından itibaren en geç 30 gün içinde yapılır.`,
      ),
      p(
        'Satıcı, siparişin bu süre içinde teslim edilemeyeceğini öngörürse Alıcı’yı bilgilendirir. Bu durumda Alıcı sözleşmeyi feshedebilir veya yeni bir teslim tarihi üzerinde anlaşabilir. Fesih halinde ödenmiş tutar, fesih bildiriminin Satıcı’ya ulaştığı tarihten itibaren 14 gün içinde iade edilir.',
      ),
      p(
        'Teslimat sırasında paketin hasarlı olduğu görülürse Alıcı’nın kargo görevlisine hasar tespit tutanağı tutturması önerilir.',
      ),
      h('Madde 7. Cayma hakkı'),
      p(
        'Alıcı, ürünün kendisine veya gösterdiği kişiye teslim edildiği günden itibaren 14 gün içinde gerekçe göstermeden ve cezai şart ödemeden sözleşmeden cayabilir. Toplu siparişlerde süre, son ürünün teslim edildiği günden başlar.',
      ),
      p(
        'Cayma bildirimi, süre içinde Satıcı’nın telefonuna, e-posta adresine veya WhatsApp hattına açık bir beyanla yapılır. Alıcı, bildirimden itibaren 10 gün içinde ürünleri Satıcı’ya geri gönderir. Satıcı, bildirimin kendisine ulaştığı tarihten itibaren 14 gün içinde ödenen tutarı, ödemenin yapıldığı yöntemle ve masrafsız olarak iade eder.',
      ),
      p(
        `Ürünler Satıcı’nın anlaşmalı kargo firması ${CARRIER} ile geri gönderilirse iade kargo ücretini Satıcı öder. Alıcı, cayma süresi içinde ürünü olağan kullanımı dışında kullanması nedeniyle oluşan değer kaybından sorumludur.`,
      ),
      h('Madde 8. Cayma hakkının kullanılamayacağı durumlar'),
      p(
        'Mesafeli Sözleşmeler Yönetmeliği’nin 15. maddesi uyarınca, Alıcı’nın istekleri veya kişisel ihtiyaçları doğrultusunda kişiselleştirilen ürünlerde (isim veya yazı ekletme, özel ölçü, renk ya da model değişikliği gibi) cayma hakkı kullanılamaz. Bu durum, teyit görüşmesinde Alıcı’ya ayrıca bildirilir.',
      ),
      h('Madde 9. Ayıplı ürün'),
      p(
        'Teslim edilen ürün ayıplıysa Alıcı, 6502 sayılı Kanun’un 11. maddesi uyarınca sözleşmeden dönme, bedelden indirim isteme, ücretsiz onarım isteme veya ürünün ayıpsız bir benzeriyle değiştirilmesini isteme haklarından birini kullanabilir. Ayıplı ürünün gönderim masrafları Satıcı’ya aittir.',
      ),
      h('Madde 10. Kurumsal alıcılar'),
      p(
        'Alıcı, siparişi ticari veya mesleki amaçla veren bir şirket ya da kurumsa (tüketici sayılmıyorsa), bu sözleşmenin yalnızca tüketicilere tanınan haklara ilişkin hükümleri (cayma hakkı gibi) uygulanmaz; diğer konularda genel hükümler ve teyit görüşmesinde kararlaştırılan koşullar geçerlidir.',
      ),
      h('Madde 11. Kişisel veriler'),
      p('Alıcı’nın kişisel verileri KVKK Aydınlatma Metni’nde açıklandığı şekilde işlenir.'),
      h('Madde 12. Uyuşmazlıkların çözümü'),
      p(
        'Bu sözleşmeden doğan uyuşmazlıklarda, Ticaret Bakanlığınca her yıl ilan edilen parasal sınırlar içinde Alıcı’nın yerleşim yerindeki veya işlemin yapıldığı yerdeki tüketici hakem heyetleri, bu sınırların üstünde tüketici mahkemeleri yetkilidir. Tüketici mahkemelerinde dava açmadan önce arabulucuya başvurulması zorunludur.',
      ),
      h('Madde 13. Yürürlük'),
      p(
        'Alıcı, sipariş talebini göndermeden önce bu sözleşmeyi okuduğunu ve onayladığını kabul eder. Sözleşme, Madde 4’te açıklandığı şekilde Satıcı’nın teyidiyle kurulur ve yürürlüğe girer.',
      ),
    ),
  },
  {
    title: 'İade ve Cayma Koşulları',
    slug: 'iade-ve-cayma',
    footerGroup: 'yasal',
    footerOrder: 3,
    content: doc(
      draft(),
      p('Bu sayfa, cayma hakkınızı ve iade sürecini sade bir dille anlatır. Bağlayıcı hükümler Mesafeli Satış Sözleşmesi’ndedir.'),
      h('Cayma süresi'),
      p(
        'Ürünler size teslim edildikten sonra 14 gün içinde gerekçe göstermeden siparişten vazgeçebilirsiniz. Toplu siparişlerde süre, son paketin teslim edildiği gün başlar.',
      ),
      h('Cayma hakkı olmayan ürünler'),
      p(
        'Size özel kişiselleştirilen ürünlerde (isim veya yazı ekletme, özel ölçü, renk ya da model değişikliği gibi) cayma hakkı yoktur. Siparişiniz bu kapsamdaysa teyit görüşmesinde size ayrıca söylenir.',
      ),
      h('İade nasıl yapılır?'),
      ul([
        '14 gün içinde bize telefonla, WhatsApp üzerinden veya e-postayla sipariş numaranızı ve iade etmek istediğiniz ürünleri bildirin.',
        'Bildirimden sonra 10 gün içinde ürünleri, mümkünse orijinal ambalajıyla, size bildirdiğimiz adrese gönderin.',
        `${CARRIER} ile gönderirseniz iade kargo ücretini biz öderiz; size iade kodunu iletiriz.`,
      ]),
      h('Para iadesi'),
      p(
        'Cayma bildiriminiz bize ulaştıktan sonra en geç 14 gün içinde ödediğiniz tutarı, ödemeyi yaptığınız yöntemle ve masrafsız olarak iade ederiz.',
      ),
      h('Kullanılmış veya zarar görmüş ürünler'),
      p(
        'Ürünü denemek için olağan ölçüde kullanmanız sorun değildir. Olağan kullanım dışında oluşan yıpranma, leke veya hasar nedeniyle ürünün değerinde düşüş olursa bu değer kaybı iade tutarından düşülebilir.',
      ),
      h('Ayıplı veya hatalı ürün'),
      p(
        'Ürün hatalı veya ayıplı gelirse bize hemen ulaşın. Onarım, değişim, bedelden indirim veya iade seçeneklerinden birini tercih edebilirsiniz; gönderim masrafları bize aittir.',
      ),
    ),
  },
  {
    title: legalLinks.kvkk.label,
    slug: legalLinks.kvkk.href.slice(1),
    footerGroup: 'yasal',
    footerOrder: 4,
    content: doc(
      draft(),
      p(
        '6698 sayılı Kişisel Verilerin Korunması Kanunu (KVKK) uyarınca, sipariş talebiniz sırasında paylaştığınız kişisel verilerin nasıl işlendiğini açıklamak isteriz.',
      ),
      h('1. Veri sorumlusu'),
      sellerInfo(),
      h('2. İşlenen kişisel veriler'),
      ul([
        'Kimlik: ad soyad',
        'İletişim: cep telefonu, e-posta adresi (isteğe bağlı), teslimat adresi (il, ilçe, açık adres)',
        'Kurum bilgisi: okul veya kurum adı (isteğe bağlı)',
        'Sipariş bilgisi: ürünler, yaş grupları, adetler, tutarlar, sipariş notu',
        'Onay kayıtları: yasal metinleri onayladığınız tarih ve saat',
        'İşlem güvenliği: sipariş gönderilirken IP adresi (yalnızca spam önleme için kısa süreli kullanılır, kaydedilmez)',
      ]),
      h('3. İşleme amaçları'),
      ul([
        'Sipariş talebinizi almak, sizi arayarak teyit etmek ve sözleşmeyi kurmak',
        'Ürünleri üretmek, kargoya vermek ve teslim etmek',
        'Sipariş hakkında sizinle telefon, WhatsApp veya e-postayla iletişim kurmak',
        'Fatura düzenlemek ve yasal saklama yükümlülüklerini yerine getirmek',
        'İade, cayma ve şikâyet süreçlerini yürütmek',
        'Siteyi kötüye kullanıma ve sahte siparişlere karşı korumak',
      ]),
      p('Verileriniz pazarlama veya reklam amacıyla kullanılmaz ve size reklam içerikli ileti gönderilmez.'),
      h('4. Hukuki sebepler'),
      ul([
        'Sözleşmenin kurulması ve ifası için gerekli olması (KVKK md. 5/2-c)',
        'Hukuki yükümlülüğün yerine getirilmesi (KVKK md. 5/2-ç), örneğin fatura ve ticari kayıtlar',
        'Bir hakkın tesisi, kullanılması veya korunması (KVKK md. 5/2-e), örneğin iade ve uyuşmazlıklar',
        'Temel hak ve özgürlüklerinize zarar vermemek kaydıyla meşru menfaat (KVKK md. 5/2-f), örneğin spam önleme',
      ]),
      h('5. Toplama yöntemi'),
      p('Verileriniz, sitedeki sipariş formunu doldurmanızla elektronik ortamda ve sonrasındaki telefon görüşmelerinde sözlü olarak toplanır.'),
      h('6. Aktarım'),
      ul([
        `Teslimat için ${CARRIER}: ad soyad, telefon ve teslimat adresi`,
        'Barındırma hizmeti sağlayıcısı: site ve veritabanı Türkiye’deki bir sunucuda barındırılır',
        '[Varsa] mali müşavir: fatura ve muhasebe kayıtları için',
        'Yetkili kamu kurum ve kuruluşları: yasal olarak istenmesi halinde',
      ]),
      p(
        'Verileriniz sitemiz üzerinden yurt dışına aktarılmaz; sitede yurt dışı merkezli analiz, reklam, captcha veya yazı tipi servisi kullanılmaz.',
      ),
      p(
        'WhatsApp ile iletişim: Sizinle WhatsApp üzerinden yazışmamız halinde telefon numaranız ve yazışma içeriği WhatsApp (Meta) altyapısından geçer ve yurt dışındaki sunucularda işlenebilir. WhatsApp’tan yazılmasını istemiyorsanız teyit görüşmesinde belirtin; sizinle yalnızca telefon ve e-postayla iletişim kurarız.',
      ),
      h('7. Saklama süresi'),
      p(
        'Sipariş ve fatura kayıtları ilgili mevzuatta öngörülen süreler boyunca (ticari defter ve belgeler için 6102 sayılı Türk Ticaret Kanunu uyarınca 10 yıl) saklanır. Süre dolunca verileriniz silinir, yok edilir veya anonim hale getirilir.',
      ),
      h('8. Haklarınız'),
      p('KVKK’nın 11. maddesi uyarınca şu haklara sahipsiniz:'),
      ul([
        'Kişisel verilerinizin işlenip işlenmediğini öğrenme ve işlenmişse bilgi talep etme',
        'İşlenme amacını ve amacına uygun kullanılıp kullanılmadığını öğrenme',
        'Yurt içinde veya yurt dışında aktarıldığı üçüncü kişileri bilme',
        'Eksik veya yanlış işlenmişse düzeltilmesini isteme',
        'KVKK’da öngörülen şartlar çerçevesinde silinmesini veya yok edilmesini isteme',
        'Düzeltme ve silme işlemlerinin aktarıldığı üçüncü kişilere bildirilmesini isteme',
        'Otomatik sistemlerle analiz edilmesi sonucu aleyhinize bir sonuç çıkmasına itiraz etme',
        'Kanuna aykırı işleme nedeniyle zarara uğramanız halinde zararın giderilmesini talep etme',
      ]),
      h('9. Başvuru'),
      p(
        'Başvurularınızı yazılı olarak yukarıdaki adrese veya [e-posta / KEP adresi] üzerinden iletebilirsiniz. Başvurunuzda ad soyadınızı, iletişim bilginizi ve talebinizi açıkça belirtmeniz gerekir. Başvurunuz en geç 30 gün içinde ücretsiz olarak sonuçlandırılır.',
      ),
    ),
  },
  {
    title: 'Gizlilik ve Çerez Politikası',
    slug: 'gizlilik-ve-cerez-politikasi',
    footerGroup: 'yasal',
    footerOrder: 5,
    content: doc(
      h('Kısaca'),
      ul([
        'Sitede üyelik yok, ödeme alınmıyor ve kart bilgisi istenmiyor.',
        'Reklam, izleme veya analiz aracı (Google Analytics, Facebook Pixel vb.) kullanılmıyor.',
        'Yazı tipleri ve görseller kendi sunucumuzdan geliyor; ziyaretiniz üçüncü taraf bir servise bildirilmiyor.',
        'Site ve veritabanı Türkiye’deki bir sunucuda barındırılıyor.',
      ]),
      h('Hangi bilgileri topluyoruz?'),
      p(
        'Yalnızca sipariş talebi gönderdiğinizde formda yazdığınız bilgileri topluyoruz. Bu bilgilerin nasıl işlendiği KVKK Aydınlatma Metni’nde ayrıntılı olarak anlatılıyor. Siteyi yalnızca gezmeniz için bizimle hiçbir bilgi paylaşmanız gerekmez.',
      ),
      h('Çerezler ve tarayıcı kayıtları'),
      p('Site, çalışması için gereken iki kayıt dışında çerez veya benzeri bir teknoloji kullanmaz:'),
      ul([
        'Sepet: sepetinizdeki ürünler tarayıcınızın yerel depolama alanında (localStorage) tutulur. Bu bilgi bize gönderilmez; yalnızca sipariş talebini gönderdiğinizde siparişle birlikte iletilir. Sepeti boşaltarak veya tarayıcı verilerini silerek kaldırabilirsiniz.',
        'Yönetici oturumu: yalnızca yönetim paneline giriş yapan site yöneticileri için bir oturum çerezi kullanılır. Ziyaretçilere bu çerez yerleştirilmez.',
      ]),
      p(
        'Bu kayıtlar sitenin çalışması için zorunlu olduğundan ve sizi izlemek için kullanılmadığından çerez onay penceresi gösterilmez. Reklam veya analiz çerezi eklenirse bu politika güncellenir ve onayınız istenir.',
      ),
      h('Güvenlik'),
      ul([
        'Sitedeki bütün bağlantılar şifrelidir (HTTPS).',
        'Sipariş bilgilerinize yalnızca yetkili yöneticiler erişebilir.',
        'Yeni sipariş bildirim e-postalarında adınız, telefonunuz veya adresiniz yer almaz; yalnızca sipariş numarası, adet ve tutar bulunur.',
        'Veriler düzenli olarak yedeklenir; yedekler de Türkiye’de saklanır.',
      ]),
      h('Değişiklikler'),
      p('Bu politika değişirse güncel hali bu sayfada yayımlanır.'),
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
