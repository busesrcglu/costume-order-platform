import { test, expect, Page } from '@playwright/test'
import { login } from '../helpers/login'
import { seedTestUser, cleanupTestUser, testUser } from '../helpers/seedUser'

test.describe('Admin Panel', () => {
  let page: Page

  test.beforeAll(async ({ browser }, testInfo) => {
    await seedTestUser()

    const context = await browser.newContext()
    page = await context.newPage()

    await login({ page, user: testUser })
  })

  test.afterAll(async () => {
    await cleanupTestUser()
  })

  test('can navigate to dashboard', async () => {
    await page.goto('http://localhost:3000/admin')
    await expect(page).toHaveURL('http://localhost:3000/admin')
    const dashboardArtifact = page.locator('span[title="Anasayfa"]').first()
    await expect(dashboardArtifact).toBeVisible()
  })

  test('can navigate to list view', async () => {
    await page.goto('http://localhost:3000/admin/collections/users')
    await expect(page).toHaveURL('http://localhost:3000/admin/collections/users')
    const listViewArtifact = page.locator('h1', { hasText: 'Yöneticiler' }).first()
    await expect(listViewArtifact).toBeVisible()
  })

  test('can navigate to edit view', async () => {
    await page.goto('http://localhost:3000/admin/collections/users/create')
    await expect(page).toHaveURL(/\/admin\/collections\/users\/[a-zA-Z0-9-_]+/)
    const editViewArtifact = page.locator('input[name="email"]')
    await expect(editViewArtifact).toBeVisible()
  })
  test('satırdaki Düzenle / Sil düğmeleri çalışır', async () => {
    const base = 'http://localhost:3000'
    // Geçici kayıt: listede başka hiçbir şeyle karışmasın
    const label = `E2E Yaş ${Date.now()}`
    // Payload çerezli API isteklerini sadece kendi sitesinden (Origin) kabul eder (CSRF koruması)
    const headers = { Origin: base }
    const res = await page.request.post(`${base}/api/age-groups`, { data: { label, order: 999 }, headers })
    expect(res.ok(), `${res.status()} ${await res.text()}`).toBeTruthy()
    const { doc } = (await res.json()) as { doc: { id: number } }

    try {
      await page.goto(`${base}/admin/collections/age-groups?limit=100`)
      await expect(page).toHaveURL(/sort=|limit=/)
      const row = page.locator('tr', { hasText: label })
      await expect(row).toBeVisible()

      // Düzenle: kaydın düzenleme sayfası
      await expect(row.getByRole('link', { name: 'Düzenle' })).toHaveAttribute(
        'href',
        `/admin/collections/age-groups/${doc.id}`,
      )

      // Sil önce onay sorar; Vazgeç bir şey silmez
      await row.getByRole('button', { name: 'Sil' }).click()
      await expect(row.getByText('Silinsin mi? Geri alınamaz.')).toBeVisible()
      await row.getByRole('button', { name: 'Vazgeç' }).click()
      await expect(row.getByRole('button', { name: 'Sil' })).toBeVisible()

      // Evet, sil: satır listeden kalkar
      await row.getByRole('button', { name: 'Sil' }).click()
      await row.getByRole('button', { name: 'Evet, sil' }).click()
      await expect(page.locator('tr', { hasText: label })).toHaveCount(0)
      const after = await page.request.get(`${base}/api/age-groups/${doc.id}`, { headers })
      expect(after.status()).toBe(404)
    } finally {
      // Test yarıda kalırsa kayıt dev veritabanında kalmasın
      await page.request.delete(`${base}/api/age-groups/${doc.id}`, { headers })
    }
  })
})
