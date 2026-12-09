import { devices, expect, test } from '@playwright/test'

import { login } from '../helpers/login'
import { deleteOrderByNo } from '../helpers/orders'
import { cleanupTestUser, seedTestUser, testUser } from '../helpers/seedUser'

// Sitenin asıl akışı, telefon boyutunda: ürün → sepet → form hataları → sipariş → teşekkür,
// sonra siparişin admin panelinde görünmesi (geçici test yöneticisiyle).
// Gerçek bir sipariş açar; test sonunda siparişi ve test yöneticisini siler. Not: sunucu IP başına 10 dakikada 5 sipariş kabul eder;
// testi kısa sürede çok kez çalıştırırsan "çok fazla sipariş" hatası alırsın (dev sunucusunu yeniden başlat).

// iPhone ölçüleri, ama tarayıcı projedeki Chromium kalsın (cihaz tanımı WebKit seçiyor)
const { defaultBrowserType: _browser, ...iphone } = devices['iPhone 13']
test.use(iphone)

const BASE = 'http://localhost:3000'
let createdOrderNo: string | null = null

// Testler sırayla çalışır: ikincisi birincinin açtığı siparişi admin'de arar
test.describe.configure({ mode: 'serial' })

test.afterAll(async () => {
  if (createdOrderNo) await deleteOrderByNo(createdOrderNo)
  await cleanupTestUser()
})

test('müşteri sepete ekleyip sipariş talebi gönderebilir', async ({ page }) => {
  const consoleErrors: string[] = []
  page.on('pageerror', (e) => consoleErrors.push(e.message))

  // Ana sayfadaki ilk ürüne git
  await page.goto(BASE)
  await page.locator('a[href^="/urun/"]').first().click()
  await page.waitForURL('**/urun/**')

  // İlk yaşa 50 adet: minimum tutarı kesin geçer
  const firstQty = page.locator('table input[inputmode="numeric"]').first()
  await firstQty.fill('50')
  await expect(page.getByText(/Toplam\s*50\s*adet/)).toBeVisible()
  await page.getByRole('button', { name: 'Sepete ekle' }).click()
  await expect(page.getByText('50 adet sepete eklendi')).toBeVisible()
  await expect(page.locator('header a[href="/sepet"]')).toContainText('50')

  // Sepet
  await page.goto(`${BASE}/sepet`)
  await expect(page.getByText('Minimum sipariş tutarına ulaştınız.')).toBeVisible()
  await page.getByRole('link', { name: 'Siparişi tamamla' }).click()
  await page.waitForURL('**/siparis')

  // Boş form: Türkçe alan hataları ve ilk hatalı alana odak
  await page.getByRole('button', { name: 'Sipariş talebini gönder' }).click()
  await expect(page.getByText('Ad soyad yazın')).toBeVisible()
  await expect(page.getByText('KVKK aydınlatma metnini okuduğunuzu onaylamanız gerekiyor')).toBeVisible()
  await expect(page.locator('#name')).toBeFocused()

  // Telefon yazarken biçimlenir
  await page.locator('#phone').pressSequentially('+905321234567')
  await expect(page.locator('#phone')).toHaveValue('0532 123 45 67')

  await page.locator('#name').fill('E2E Test')
  await page.locator('#institution').fill('E2E Anaokulu')
  await page.locator('#city').selectOption('İzmir')
  await page.locator('#district').fill('Karşıyaka')
  await page.locator('#address').fill('Test Mah. Deneme Sok. No 1')
  await page.locator('input[name=preInfo]').check()
  await page.locator('input[name=contract]').check()
  await page.locator('input[name=kvkk]').check()

  // Spam koruması 3 saniyeden kısa sürede gönderilen formu reddeder
  await page.waitForTimeout(3500)
  await page.getByRole('button', { name: 'Sipariş talebini gönder' }).click()

  await page.waitForURL('**/siparis/tesekkurler?no=*', { timeout: 20_000 })
  createdOrderNo = new URL(page.url()).searchParams.get('no')
  expect(createdOrderNo).toMatch(/^\d{4}-\d+$/)
  await expect(page.getByRole('heading', { name: 'Siparişiniz alındı' })).toBeVisible()
  await expect(page.getByText(createdOrderNo!)).toBeVisible()

  // Sepet temizlendi: rozet yok
  await expect(page.locator('header a[href="/sepet"]')).not.toContainText(/\d/)

  expect(consoleErrors).toEqual([])
})

test('sipariş admin panelinde görünür', async ({ browser }) => {
  test.skip(!createdOrderNo, 'Önceki test sipariş açamadı')
  const no = createdOrderNo!
  await seedTestUser()

  // Admin masaüstünde kullanılıyor
  const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 } })
  const page = await ctx.newPage()
  await login({ page, user: testUser })

  // Sol menüde "Yeni siparişler" rozeti en az 1
  const navNew = page.locator('a.ks-navnew')
  await expect(navNew).toBeVisible()
  await expect(navNew.locator('.ks-navnew__badge')).toHaveText(/^[1-9]\d*$/)

  // Durum filtresi: "Yeni"ye tıklayınca liste süzülür ve sipariş orada
  await page.goto(`${BASE}/admin/collections/orders`)
  // Payload liste açılınca adresi varsayılanlarla bir kez yeniden yazıp listeyi tazeliyor;
  // o bitmeden tıklanırsa tıklama yeniden çizilen düğmeye denk gelip kayboluyor
  await expect(page).toHaveURL(/sort=/)
  await page.locator('.ks-filter a', { hasText: 'Yeni' }).click()
  await expect(page).toHaveURL(/where.*status.*yeni/)
  const row = page.locator('tr', { hasText: no })
  await expect(row).toBeVisible()
  await expect(row.locator('.ks-status--yeni')).toHaveText('Yeni')
  await expect(row).toContainText('E2E Anaokulu')

  // Sipariş detayı: kalem tablosu ve iletişim butonları
  await row.locator('a', { hasText: no }).first().click()
  await expect(page.locator('.ks-panel__title', { hasText: 'Sipariş kalemleri' })).toBeVisible()
  await expect(page.locator('.ks-table tfoot')).toContainText('50')
  await expect(page.locator('.ks-actions__phone')).toHaveText('0532 123 45 67')
  await expect(page.locator('a.ks-btn', { hasText: 'Ara' })).toHaveAttribute('href', 'tel:+905321234567')
  const wa = await page.locator('a.ks-btn--wa').getAttribute('href')
  expect(wa).toContain('https://wa.me/905321234567?text=')
  expect(decodeURIComponent(wa!)).toContain(`${no} numaralı siparişiniz`)

  // Atölye çıktısı: yeni sekmede, fiyatsız, yaş × adet
  const [print] = await Promise.all([ctx.waitForEvent('page'), page.locator('a.ks-btn--ghost').click()])
  await print.waitForLoadState()
  await expect(print.getByRole('heading', { name: `Sipariş ${no}` })).toBeVisible()
  await expect(print.getByText('Toplam: 50 adet')).toBeVisible()
  await expect(print.getByText('E2E Anaokulu')).toBeVisible()
  await expect(print.locator('main')).not.toContainText('TL')

  await ctx.close()
})

test('olmayan sayfa Türkçe 404 gösterir', async ({ page }) => {
  const res = await page.goto(`${BASE}/boyle-bir-sayfa-yok`)
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Aradığınız sayfa bulunamadı' })).toBeVisible()
})
