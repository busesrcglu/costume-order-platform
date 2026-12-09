/**
 * TEK SEFERLİK: Gün 9'dan önce "push" ile kurulmuş yerel veritabanını migration düzenine geçirir.
 *
 *   pnpm db:baseline
 *
 * Tablolar zaten var olduğu için ilk migration'ı (src/migrations/*_ilk) "uygulandı" olarak işaretler
 * ve dev modunun bıraktığı geçici kaydı siler. Veriye dokunmaz. Tekrar çalıştırmak zararsızdır.
 * Yeni (boş) bir veritabanında ÇALIŞTIRMA: orada `pnpm payload migrate` kullan.
 */
import config from '@payload-config'
import { getPayload } from 'payload'

import { migrations } from '../migrations'

const payload = await getPayload({ config })
const first = migrations[0]?.name
if (!first) {
  payload.logger.error('Migration bulunamadı.')
  process.exit(1)
}

const tables = await payload.count({ collection: 'products', overrideAccess: true }).catch(() => null)
if (!tables) {
  payload.logger.error('Tablolar yok gibi görünüyor; bu boş bir veritabanı. `pnpm payload migrate` kullan.')
  process.exit(1)
}

const existing = await payload.find({ collection: 'payload-migrations', pagination: false, depth: 0 })
const devRows = existing.docs.filter((m) => m.batch === -1)
for (const row of devRows) {
  await payload.delete({ collection: 'payload-migrations', id: row.id })
}
if (existing.docs.some((m) => m.name === first)) {
  payload.logger.info(`Zaten işaretli: ${first}`)
} else {
  await payload.create({ collection: 'payload-migrations', data: { name: first, batch: 1 } })
  payload.logger.info(`İşaretlendi: ${first} (dev kaydı silindi: ${devRows.length})`)
}
process.exit(0)
