import { devices, expect, test } from '@playwright/test'

import { deleteOrderByNo } from '../helpers/orders'

// Sitenin asıl akışı, telefon boyutunda: ürün → sepet → form hataları → sipariş → teşekkür.
// Gerçek bir sipariş açar ve test sonunda siler. Not: sunucu IP başına 10 dakikada 5 sipariş kabul eder;
// testi kısa sürede çok kez çalıştırırsan "çok fazla sipariş" hatası alırsın (dev sunucusunu yeniden başlat).

// iPhone ölçüleri, ama tarayıcı projedeki Chromium kalsın (cihaz tanımı WebKit seçiyor)
const { defaultBrowserType: _browser, ...iphone } = devices['iPhone 13']
test.use(iphone)

const BASE = 'http://localhost:3000'
let createdOrderNo: string | null = null

test.afterAll(async () => {
  if (createdOrderNo) await deleteOrderByNo(createdOrderNo)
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

test('olmayan sayfa Türkçe 404 gösterir', async ({ page }) => {
  const res = await page.goto(`${BASE}/boyle-bir-sayfa-yok`)
  expect(res?.status()).toBe(404)
  await expect(page.getByRole('heading', { name: 'Aradığınız sayfa bulunamadı' })).toBeVisible()
})
