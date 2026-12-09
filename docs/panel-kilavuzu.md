# Yönetim paneli kullanım kılavuzu

Bu kılavuz siteyi yönetecek kişi içindir. Teknik bilgi gerekmez.

**Panelin adresi:** `https://alanadınız/admin` (kısayol: sitenin adresinin sonuna `/admin` yazın).
Telefondan da açılır, ama ürün eklemek ve fotoğraf yüklemek bilgisayarda daha rahattır.

> Panelde yaptığınız her değişiklik **Kaydet**'e bastığınız anda sitede görünür. Bekleme yoktur.

---

## 1. Panele giriş

E-posta adresinizi ve şifrenizi yazıp **Giriş**'e basın. Şifrenizi unutursanız giriş ekranındaki
**"Parolanızı mı unuttunuz?"** bağlantısına tıklayın, e-postanıza sıfırlama bağlantısı gelir.

Giriş yapınca ana ekranda üç bölüm görürsünüz:

![Panelin ana ekranı](panel-kilavuzu/01-panel.png)

| Bölüm | İçinde ne var |
|---|---|
| **Siparişler** | Siteden gelen sipariş talepleri |
| **Ürünler** | Ürünler, kategoriler, yaş grupları, görseller |
| **Ayarlar** | Sayfalar (Hakkımızda, yasal metinler…), yöneticiler, site ayarları |

Sol üstteki **☰** düğmesi menüyü açar. Menünün en üstündeki **"Yeni siparişler"** kutusu, henüz
ilgilenmediğiniz sipariş sayısını gösterir; tıklayınca doğrudan o siparişler açılır.

---

## 2. Yeni sipariş geldiğinde

Siteden sipariş verilince size **e-posta** gelir. E-postada sadece sipariş numarası, adet ve tutar
yazar (müşteri bilgileri güvenlik için e-postaya konmaz); ayrıntılar paneldedir.

> **Sitede ödeme alınmaz.** Müşteri sadece "sipariş talebi" bırakır. Müşteriyi siz arar, ödemeyi
> siz alırsınız.

### Sipariş listesi

**Siparişler** sayfasında üstteki düğmelerle duruma göre süzebilirsiniz. Yanındaki sayı, o durumda
kaç sipariş olduğunu gösterir. Arama kutusuna sipariş numarası yazarak da bulabilirsiniz.

![Sipariş listesi](panel-kilavuzu/02-siparisler.png)

Her satırın sonundaki **İşlemler** kolonunda iki düğme vardır:
- **Düzenle:** siparişin ayrıntısını açar (sipariş numarasına tıklamakla aynı).
- **Sil:** önce "Silinsin mi?" diye sorar; **Evet, sil** derseniz silinir, geri alınamaz.
  Vazgeçilen siparişleri silmeyin, durumunu **İptal** yapın.

### Birden çok kaydı aynı anda değiştirme

Her listede satırların başındaki kutucuklarla birden çok kayıt seçebilirsiniz. Seçince sağ üstte
iki düğme çıkar:
- **Düzenle (toplu):** seçtiğiniz kayıtların hepsine aynı değeri yazar. Açılan pencerede
  "Düzenlenecek alanları seçin" kutusundan alanı seçin, değeri girin, **Kaydet**'e basın.
  Örnekler: beş siparişi birden **Kargoda** yapmak, on ürünün **Sitede göster** işaretini birden
  kaldırmak. Sıra numaraları (menü sırası, yaş sırası, footer sırası) toplu değiştirilemez; her
  kaydın numarası farklı olmalı.
- **Sil (toplu):** seçtiğiniz kayıtların hepsini siler. Geri alınamaz; dikkatli kullanın.

### Bir siparişin adımları

Siparişin numarasına tıklayınca ayrıntı açılır:

![Sipariş ayrıntısı](panel-kilavuzu/03-siparis-detay.png)

1. **Müşteriyle konuşun.** Sağdaki kutuda üç düğme var:
   - **📞 Ara**: telefondan açtıysanız doğrudan arar.
   - **💬 WhatsApp'tan yaz**: WhatsApp'ı açar, mesajın başını hazır yazar
     ("Merhaba, … numaralı siparişiniz hakkında"). Göndermeden önce değiştirebilirsiniz.
   - **🖨️ Atölye çıktısı**: dikiş için yazdırılacak sayfayı açar (aşağıda).
2. **Ödemeyi alınca** sağdaki **Durum**'u **Hazırlanıyor** yapın ve **Kaydet**'e basın.
3. **Kargoya verince** durumu **Kargoda** yapın. Bu durumda **Kargo firması** ve **Takip numarası**
   alanları açılır; doldurup **Kaydet**'e basın.
4. **Teslim edilince** durumu **Tamamlandı** yapın.
5. Müşteri vazgeçerse durumu **İptal** yapın. Siparişi silmeyin; kaydı kalsın.

**İç not** alanına sadece sizin göreceğiniz notlar yazabilirsiniz, müşteri görmez.
Örnek: "Kaparo alındı, 12 Mayıs teslim".

**Değiştirilemeyen alanlar:** sipariş kalemleri, tutarlar ve müşterinin onay tarihleri sipariş anında
kaydedilir ve sonradan değiştirilemez. Ürünün fiyatını sonradan değiştirseniz bile eski siparişin
tutarı aynı kalır. Adet değişecekse bunu **İç not**'a yazın.

### Atölye çıktısı

Dikiş için yaş ve adet listesi. Fiyat yazmaz. Her satırın yanında işaretlemek için kutucuk vardır.
**Yazdır** düğmesine basın (ya da `Ctrl + P`).

![Atölye çıktısı](panel-kilavuzu/04-atolye-ciktisi.png)

---

## 3. Ürünler

**Ürünler** sayfasında bütün ürünler küçük fotoğraflarıyla listelenir.

![Ürün listesi](panel-kilavuzu/05-urunler.png)

> Listede bir kolon (örneğin **Fotoğraflar** ya da **İşlemler**) görünmüyorsa: arama kutusunun
> yanındaki **Sütunlar** düğmesine basın ve o kolonu seçin. Bu seçim hatırlanır.

### Yeni ürün ekleme

Sağ üstteki **Yeni oluştur**'a basın:

![Ürün ekleme ekranı](panel-kilavuzu/06-urun-duzenle.png)

| Alan | Ne yazılır |
|---|---|
| **Ürün adı** | Sitede görünen ad. Örn. "Kırmızı Tütü Etekli 23 Nisan Gösteri Kostümü" |
| **Ürün kodu** | Kendi kodunuz. Örn. GK-1009. Müşteri telefonda bu kodu söyleyebilir |
| **Fotoğraflar** | **Yeni oluştur** ile bilgisayardan yükleyin ya da dosyayı kutuya sürükleyin. **İlk fotoğraf kapaktır.** Sırayı soldaki ⠿ tutamacıyla sürükleyerek değiştirebilirsiniz |
| **Fiyat** | KDV dahil, tek fiyat (bütün yaşlar için aynı). Sadece rakam: `1250` |
| **Hazırlanma süresi** | Boş bırakırsanız Site Ayarları'ndaki varsayılan süre yazar |
| **Yaş grupları** | Bu kostümün dikilebildiği yaşlar. Müşteri her yaş için ayrı adet girer |
| **Kategoriler** | Bir ürün birden fazla kategoride olabilir |
| **Açıklama** | Ürün sayfasında görünen yazı |
| **Set içeriği** | Kostümle gelen parçalar, her satıra bir tane (Etek, Taç, Asa…) |
| **Sitede göster** | İşareti kaldırırsanız ürün siteden gizlenir ama silinmez |
| **Ana sayfada öne çıkar** | İşaretlerseniz ana sayfada görünür |

Bitirince **Kaydet**'e basın.

**Fotoğraf ipuçları:**
- **Dikey** çekin (boyu eninden uzun, yaklaşık 2:3). Yatay fotoğraflar kırpılır.
- Telefon fotoğrafı yeterli. Site fotoğrafları kendisi küçültür, ayrıca boyut ayarlamanıza gerek yok.
- Sade, açık renkli bir zemin önünde çekilen kostümler sitede en iyi görünür.

### Ürünü kaldırma

Satıştan kalkan bir ürünü **silmek yerine "Sitede göster" işaretini kaldırın.** Eski siparişler
etkilenmez, ürünü sonra tekrar açabilirsiniz. Listedeki **Sil** düğmesi ürünü tamamen siler; sadece yanlışlıkla
eklenmiş ürünler için kullanın.

### Dikkat: "URL adı"

Sağdaki **URL adı**, ürünün internet adresidir. İlk kayıtta kendiliğinden oluşur. **Sonradan
değiştirmeyin:** müşterilerin paylaştığı ya da Google'daki eski bağlantılar çalışmaz olur.
Ürünün adını değiştirmek sorun değildir; adres eskisi gibi kalır.

---

## 4. Kategoriler ve yaş grupları

**Kategoriler** sitenin üst menüsündeki başlıklardır (23 Nisan, Meslekler, Halk Oyunları…).

![Kategori ekranı](panel-kilavuzu/07-kategori.png)

- **Menü sırası:** küçük sayı önce gelir (1, 2, 3…). Her kategoriye farklı bir numara verin; aynı
  numarayı girerseniz panel hangi kategoride kullanıldığını söyler. Yeni kategori kendiliğinden en
  sona eklenir. İki kategorinin yerini değiştirmek için önce birine boş bir numara verin (örn. 99),
  sonra diğerini düzeltin.
- **Üst menüde göster:** işareti kaldırırsanız kategori menüde görünmez.
- **Kapak görseli:** ana sayfadaki kategori kutusunda görünür (zorunlu değil).
- **Tanıtım yazısı:** kategori sayfasının altında çıkar. Google'da bulunmak için 2–3 paragraf
  yazmanız faydalı olur.

**Yaş grupları** ("3-4 Yaş", "5-6 Yaş"…) bütün ürünlerde ortaktır. Yeni bir yaş aralığı
gerekirse buradan ekleyin. **Sıra** alanı, yaşların ürün sayfasındaki sırasını belirler.

> Ürünlerde kullanılan bir kategoriyi ya da yaş grubunu **silmeyin.** Sadece adı yanlışsa
> adını düzeltin.

---

## 5. Site ayarları

**Ayarlar › Site Ayarları** üç sekmeden oluşur:

![Site ayarları](panel-kilavuzu/08-site-ayarlari.png)

- **Sipariş**
  - **Minimum sipariş tutarı:** sepet bu tutarın altındaysa müşteri sipariş veremez (şu an 5.000 TL).
  - **Varsayılan hazırlanma süresi:** üründe süre yazılmamışsa bu gösterilir.
  - **Yeni sipariş bildirim e-postası:** sipariş gelince e-postanın gideceği adres.
- **İletişim:** telefon, WhatsApp, e-posta, adres, Instagram ve ETBİS karekodu. Sitenin alt
  kısmında ve teşekkür sayfasında görünür. Telefonları `0532 123 45 67` gibi yazmanız yeterli.
- **Duyuru şeridi:** sitenin en üstündeki ince yazı. Örn. "23 Nisan siparişleri için son gün
  10 Nisan". Boş bırakırsanız şerit görünmez.

---

## 6. Sayfalar

**Ayarlar › Sayfalar**: sitenin altındaki (footer) üç gruptaki sayfalar:

- **Kurumsal:** Hakkımızda, İletişim
- **Sipariş:** Sipariş nasıl verilir, Teslimat ve Kargo, Sıkça Sorulan Sorular
- **Yasal:** Ön Bilgilendirme Formu, Mesafeli Satış Sözleşmesi, İade ve Cayma Koşulları,
  KVKK Aydınlatma Metni, Gizlilik ve Çerez Politikası

Metni değiştirip **Kaydet**'e basmanız yeterli.

- **Footer'daki yeri:** sayfanın sitenin altındaki hangi başlık altında görüneceği.
- **Yayından önce:** sayfalardaki [köşeli parantez] bilgileri (şirket unvanı, adres, vergi no…)
  doldurun ve en üstteki "TASLAK" satırını silin.
- Yasal sayfaların **URL adını değiştirmeyin**; sipariş formundaki onay kutuları bu sayfalara bağlıdır.
- Kargo firması ya da kargo ücreti (şu an ücretsiz) değişirse Teslimat ve Kargo, SSS, Ön Bilgilendirme
  Formu, Mesafeli Satış Sözleşmesi ve İade ve Cayma sayfalarını birlikte güncelleyin. Sepetteki
  "Kargo: Ücretsiz" yazısı için teknik sorumluya haber verin.

---

## 7. Yönetici ekleme ve şifre

**Ayarlar › Yöneticiler › Yeni oluştur** ile panele girebilecek yeni bir kişi ekleyebilirsiniz.
Sitede müşteri üyeliği yoktur; buradaki herkes paneli tamamen yönetebilir. Sadece güvendiğiniz
kişileri ekleyin.

Kendi şifrenizi değiştirmek için sağ üstteki yuvarlak simgeye (hesabınız) tıklayın.

---

## Sık sorulanlar

**Değişikliğim sitede görünmüyor.**
**Kaydet**'e bastığınızdan emin olun (düğme gri değilse kaydedilmemiş değişiklik vardır). Sonra
sitede sayfayı yenileyin.

**Müşteri sipariş veremediğini söylüyor.**
En sık sebep minimum tutardır: sepet toplamı Site Ayarları'ndaki tutarın altındaysa sipariş
düğmesi çalışmaz. Sepetindeki bir ürünün "Sitede göster" işaretini kaldırdıysanız müşteri
"ürün artık satışta değil" uyarısı görür; o ürünü sepetten çıkarması gerekir.

**Bir siparişi yanlışlıkla sildim.**
Silinen sipariş geri alınamaz, ama site her gece yedek alır. Sitenin teknik sorumlusuna haber
verin, yedekten geri getirilebilir.

**Bir şey bozuldu, ne yapmalıyım?**
Paneldeki bir değişiklik siteyi bozamaz; en kötü ihtimalle bir ürün ya da yazı yanlış görünür ve
düzeltirsiniz. Sitede hata sayfası çıkıyorsa ya da sipariş gelmiyorsa teknik sorumluya yazın.
