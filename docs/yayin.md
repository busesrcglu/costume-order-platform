# Yayın rehberi (VPS)

Site tek bir Türkiye lokasyonlu VPS'te Docker ile çalışır: **site (Next.js + Payload)**, **PostgreSQL** ve
**Caddy** (HTTPS sertifikasını kendisi alır). Dosyalar:

| Dosya | Ne işe yarar |
|---|---|
| `Dockerfile` | Site imajı (`runner`) ve migration çalıştırıcı (`migrator`) |
| `docker-compose.prod.yml` | db + app + caddy, volume'lar: `pgdata`, `media`, `caddy_data` |
| `Caddyfile` | Alan adı, HTTPS, güvenlik başlıkları |
| `.env.production.example` | Sunucudaki `.env.production` için şablon (gerçek dosya git'e girmez) |
| `scripts/server-setup.sh` | Yeni sunucunun ilk kurulumu (güvenlik duvarı, SSH, Docker) |
| `scripts/deploy.sh` | Kur / güncelle |
| `scripts/backup.sh` | Gece yedeği |

## Gerekenler (yayından önce)

- [ ] **VPS:** Türkiye lokasyonlu, Ubuntu 24.04, en az 4 GB RAM. Arkadaşının şirketi adına.
- [ ] **Alan adı:** DNS'te `A` kaydı → VPS IP'si (hem `alanadi.com.tr` hem `www.alanadi.com.tr`).
- [ ] **SSH anahtarı** VPS'e eklenmiş olmalı (sağlayıcının panelinden ya da `ssh-copy-id root@IP`).
- [ ] **SMTP** bilgileri (sipariş bildirim e-postası için). Alan adının e-posta hizmeti en temizi.
- [ ] **Yedek için sunucu dışı yer** (KVKK: Türkiye'de). Örn. aynı sağlayıcıda küçük bir depolama sunucusu.
- [ ] **Telefon bildirimi kararı** (SMS / ücretli WhatsApp / sadece e-posta). Şimdilik sadece e-posta.
- [ ] **Sayfa metinleri:** yasal metinler ve diğer sayfalardaki [köşeli parantez] bilgileri doldurulacak: satıcı unvanı, adres, vergi no, MERSİS, KVKK başvuru adresi.

## 1. Sunucunun ilk kurulumu (bir kez)

```bash
ssh root@SUNUCU_IP
git clone https://github.com/busesrcglu/costume-order-platform.git /opt/kostum-sitesi
sudo bash /opt/kostum-sitesi/scripts/server-setup.sh
```

Betik bittiğinde **bu oturumu kapatmadan** yeni bir terminalde `ssh deploy@SUNUCU_IP` ile girişi dene.
Şifreyle giriş artık kapalı, sadece SSH anahtarı çalışır.

```bash
# root olarak: proje klasörünü deploy kullanıcısına ver
chown -R deploy:deploy /opt/kostum-sitesi
```

## 2. Siteyi kurma

`deploy` kullanıcısıyla:

```bash
cd /opt/kostum-sitesi
cp .env.production.example .env.production
chmod 600 .env.production
nano .env.production        # bütün BURAYA_... değerlerini doldur
./scripts/deploy.sh
```

`deploy.sh` sırasıyla: kodu günceller → veritabanını başlatır → migration'ları uygular →
siteyi derler (derleme veritabanını okur) → siteyi ve Caddy'yi başlatır.

### İlk kurulumdan hemen sonra (önemli)

1. **Hemen** `https://alanadi.com.tr/admin` adresine git ve ilk yönetici hesabını oluştur.
   Payload, hiç kullanıcı yokken bu sayfayı herkese açık gösterir; bu yüzden beklemeden yap.
2. Taslak sayfaları ekle (kurumsal, sipariş ve yasal sayfalar). Sipariş formundaki onay linkleri yasal sayfalara bağlı:
   ```bash
   docker compose -f docker-compose.prod.yml run --rm migrate pnpm seed:pages
   ```
   Örnek ürün verisini (`pnpm seed`) yayında **çalıştırma**.
3. Admin'de **Site Ayarları**: minimum tutar, bildirim e-postası, telefon, WhatsApp, adres, ETBİS karekodu.
4. Kategoriler ve yaş grupları, sonra ürünler.
5. Test siparişi ver; bildirim e-postasının geldiğini kontrol et, sonra siparişi sil.

## 3. Güncelleme

GitHub'a gönderilen yeni kodu yayına almak için:

```bash
ssh deploy@SUNUCU_IP
cd /opt/kostum-sitesi && ./scripts/deploy.sh
```

Derleme birkaç dakika sürer; bu sırada eski sürüm çalışmaya devam eder.

## 4. Yedekleme

```bash
crontab -e     # deploy kullanıcısıyla
# her gece 03:30
30 3 * * * /opt/kostum-sitesi/scripts/backup.sh >> /home/deploy/kostum-backup.log 2>&1
```

- `backups/` altında `db-TARİH.dump` (veritabanı) ve `media-TARİH.tgz` (görseller). 7 gün saklanır.
- `.env.production` içindeki `BACKUP_REMOTE` doluysa (örn. `yedek@10.0.0.5:/yedek/kostum/`) her gece
  oraya da kopyalanır. Bunun için deploy kullanıcısının SSH anahtarı o sunucuya eklenmiş olmalı.
- **Ayda bir** geri yüklemeyi dene; denenmemiş yedek, yedek sayılmaz.

### Yedekten geri yükleme

```bash
cd /opt/kostum-sitesi
COMPOSE="docker compose -f docker-compose.prod.yml"
$COMPOSE stop app

# Veritabanı (DİKKAT: mevcut verinin üstüne yazar)
$COMPOSE exec -T db pg_restore -U kostum -d kostum --clean --if-exists < backups/db-TARİH.dump

# Görseller
docker run --rm -v kostum_media:/media -v "$PWD/backups":/in alpine \
  sh -c 'rm -rf /media/* && tar xzf /in/media-TARİH.tgz -C /media'

$COMPOSE start app
```

## Veritabanı şeması (migration)

Şema sadece migration ile değişir (`push: false`). Bir koleksiyonda alan ekleyip çıkarınca:

```bash
pnpm payload migrate:create kisa-aciklama   # src/migrations altında dosya oluşturur → commit'le
pnpm payload migrate                        # yerel veritabanına uygular
```

Yayında `deploy.sh` bekleyen migration'ları kendisi uygular.

> Yerel veritabanı Gün 9'dan önce "push" ile kurulmuştu; `pnpm db:baseline` ile ilk migration
> "uygulandı" olarak işaretlendi (bir kez yapıldı, tekrar gerekmez).

## Sorun giderme

```bash
COMPOSE="docker compose -f docker-compose.prod.yml"
$COMPOSE ps                 # servislerin durumu
$COMPOSE logs -f app        # site logları (sipariş ve e-posta hataları burada)
$COMPOSE logs -f caddy      # SSL / alan adı sorunları
$COMPOSE restart app
```

- **SSL alınamıyor:** DNS kaydı henüz yayılmamış olabilir (`dig alanadi.com.tr`), 80 ve 443 açık olmalı.
- **Derleme "veritabanına bağlanılamadı" diyor:** `db` çalışıyor mu (`$COMPOSE ps`), `.env.production`'daki
  `DATABASE_URL` şifresi `POSTGRES_PASSWORD` ile aynı mı?
- **Çok fazla sipariş hatası:** IP başına 10 dakikada 5 sipariş sınırı var; `restart app` sıfırlar.
