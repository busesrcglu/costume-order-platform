import { getPayload } from 'payload'
import config from '../../src/payload.config.js'

/** E2E testin oluşturduğu siparişi siler (veritabanında test siparişi birikmesin). */
export async function deleteOrderByNo(orderNo: string): Promise<void> {
  const payload = await getPayload({ config })
  await payload.delete({ collection: 'orders', where: { orderNo: { equals: orderNo } } })
}
