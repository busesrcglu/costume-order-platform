/**
 * Örnek veri yükleyici
 *
 *   pnpm seed          -> veritabanı boşsa örnek verileri ekler
 *   pnpm seed:reset    -> örnek ürünleri, kategorileri ve yaş gruplarını silip yeniden ekler
 *
 * Gerçek ürünler girilmeye başlandıktan sonra `seed:reset` ÇALIŞTIRMA:
 * tüm ürünleri ve kategorileri siler.
 */
import config from '@payload-config'
import { getPayload } from 'payload'
import sharp from 'sharp'

const reset = process.env.SEED_RESET === '1'
const payload = await getPayload({ config })
// Seed Next dışında çalışır; admin hook'larındaki önbellek yenilemesini kapat
const context = { disableRevalidate: true }

const existing = await payload.count({ collection: 'products' })
if (existing.totalDocs > 0 && !reset) {
  payload.logger.info('Veritabanında zaten ürün var, örnek veri eklenmedi. Sıfırlamak için: pnpm seed:reset')
  process.exit(0)
}

if (reset) {
  payload.logger.info('Mevcut ürünler, kategoriler, yaş grupları ve örnek görseller siliniyor...')
  await payload.delete({ context, collection: 'products', where: { id: { exists: true } } })
  await payload.delete({ context, collection: 'categories', where: { id: { exists: true } } })
  await payload.delete({ context, collection: 'age-groups', where: { id: { exists: true } } })
  await payload.delete({ context, collection: 'media', where: { filename: { like: 'ornek-' } } })
}

// --- Site ayarları -----------------------------------------------------------
await payload.updateGlobal({
  context,
  slug: 'site-settings',
  data: {
    minOrderTotal: 5000,
    defaultProductionTime: '7-10 iş günü',
    announcement: 'Okul ve kreşlere toplu sipariş',
  },
})

// --- Yaş grupları ------------------------------------------------------------
const ageLabels = ['2-3', '3-4', '4-5', '5-6', '6-7', '7-8', '8-9', '9-10', '10-11', '11-12']
const ages: Record<string, number> = {}
for (const [i, label] of ageLabels.entries()) {
  const doc = await payload.create({ context, collection: 'age-groups', data: { label: `${label} Yaş`, order: i + 1 } })
  ages[label] = doc.id
}
const ageRange = (from: string, to: string) => {
  const start = ageLabels.indexOf(from)
  const end = ageLabels.indexOf(to)
  return ageLabels.slice(start, end + 1).map((l) => ages[l])
}

// --- Kategoriler -------------------------------------------------------------
const categoryTitles = ['23 Nisan', 'Milli Bayramlar', 'Meslekler', 'Hayvanlar', 'Masal Kahramanları', 'Halk Oyunları']
const categories: Record<string, number> = {}
for (const [i, title] of categoryTitles.entries()) {
  const doc = await payload.create({ context, collection: 'categories', data: { title, order: i + 1, showInMenu: true } })
  categories[title] = doc.id
}

// --- Yer tutucu görsel -------------------------------------------------------
// Gerçek fotoğraflar gelene kadar her ürün için renkli bir kart üretir.
async function placeholderImage(name: string, label: string, color: string) {
  const lines = wrap(label, 18)
  const text = lines
    .map(
      (line, i) =>
        `<text x="600" y="${1000 + i * 80}" font-family="DejaVu Sans, Arial, sans-serif" font-size="64" fill="#1f1b19" text-anchor="middle">${escapeXml(line)}</text>`,
    )
    .join('')
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="1800">
    <rect width="1200" height="1800" fill="${color}"/>
    <circle cx="600" cy="700" r="170" fill="#ffffff" opacity="0.55"/>
    <circle cx="545" cy="640" r="55" fill="#ffffff" opacity="0.9"/>
    ${text}
    <text x="600" y="1650" font-family="DejaVu Sans, Arial, sans-serif" font-size="36" fill="#6b6460" text-anchor="middle">ÖRNEK GÖRSEL</text>
  </svg>`
  const data = await sharp(Buffer.from(svg)).png().toBuffer()
  return payload.create({
    context,
    collection: 'media',
    data: { alt: `${label} (örnek görsel)` },
    file: { data, mimetype: 'image/png', name: `ornek-${name}.png`, size: data.length },
  })
}

// --- Ürünler -----------------------------------------------------------------
const products = [
  {
    title: 'Kırmızı Tütü Etekli 23 Nisan Gösteri Kostümü',
    code: 'GK-1001',
    price: 1250,
    categories: ['23 Nisan', 'Milli Bayramlar'],
    ages: ageRange('3-4', '9-10'),
    includes: 'Ay yıldız baskılı tişört\nKırmızı tütü etek\nSaç tokası',
    color: '#f1d4d7',
    featured: true,
  },
  {
    title: 'Ay Yıldızlı Beyaz Gösteri Elbisesi',
    code: 'GK-1002',
    price: 1150,
    categories: ['23 Nisan', 'Milli Bayramlar'],
    ages: ageRange('2-3', '8-9'),
    includes: 'Elbise\nTaç',
    color: '#f3ece4',
    featured: true,
  },
  {
    title: 'Küçük İtfaiyeci Kostümü',
    code: 'GK-1003',
    price: 1390,
    categories: ['Meslekler'],
    ages: ageRange('3-4', '7-8'),
    includes: 'Ceket\nPantolon\nKask',
    color: '#f6dccb',
    featured: true,
  },
  {
    title: 'Uğur Böceği Kanatlı Kostüm Seti',
    code: 'GK-1004',
    price: 890,
    categories: ['Hayvanlar', '23 Nisan'],
    ages: ageRange('2-3', '6-7'),
    includes: 'Kanat\nTaç\nAsa',
    color: '#f0d2d0',
    featured: true,
  },
  {
    title: 'Zeybek Halk Oyunları Kıyafeti',
    code: 'GK-1005',
    price: 1690,
    categories: ['Halk Oyunları'],
    ages: ageRange('5-6', '11-12'),
    includes: 'Gömlek\nŞalvar\nKuşak\nBaşlık',
    color: '#e6dccd',
    featured: true,
  },
  {
    title: 'Pamuk Prenses Masal Kostümü',
    code: 'GK-1006',
    price: 1450,
    categories: ['Masal Kahramanları'],
    ages: ageRange('3-4', '8-9'),
    includes: 'Elbise\nPelerin\nSaç bandı',
    color: '#dfe3ef',
    featured: true,
  },
  {
    title: 'Doktor Önlüğü ve Aksesuar Seti',
    code: 'GK-1007',
    price: 990,
    categories: ['Meslekler'],
    ages: ageRange('3-4', '10-11'),
    includes: 'Önlük\nSteteskop\nBone',
    color: '#dcebe6',
    featured: true,
  },
  {
    title: 'Papatya Çiçek Dans Kostümü',
    code: 'GK-1008',
    price: 950,
    categories: ['23 Nisan'],
    ages: ageRange('2-3', '7-8'),
    includes: 'Elbise\nPapatya taç',
    color: '#f4efd6',
    featured: true,
  },
]

for (const p of products) {
  const image = await placeholderImage(p.code.toLowerCase(), p.title, p.color)
  await payload.create({
    context,
    collection: 'products',
    data: {
      title: p.title,
      code: p.code,
      price: p.price,
      images: [image.id],
      ages: p.ages,
      categories: p.categories.map((c) => categories[c]),
      includes: p.includes,
      description: paragraph(
        `${p.title}, okul gösterileri ve özel günler için siparişe özel dikilir. Toplu siparişlerde her yaş için ayrı adet girebilirsiniz.`,
      ),
      isActive: true,
      featured: p.featured,
    },
  })
  payload.logger.info(`Ürün eklendi: ${p.code} ${p.title}`)
}

payload.logger.info('Örnek veriler hazır.')
process.exit(0)

// --- yardımcılar -------------------------------------------------------------
function wrap(text: string, max: number) {
  const words = text.split(' ')
  const lines: string[] = []
  let line = ''
  for (const w of words) {
    if ((line + ' ' + w).trim().length > max) {
      lines.push(line.trim())
      line = w
    } else {
      line += ' ' + w
    }
  }
  if (line.trim()) lines.push(line.trim())
  return lines
}

function escapeXml(s: string) {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
}

/** Lexical zengin metin alanı için tek paragraflık içerik */
function paragraph(text: string) {
  return {
    root: {
      type: 'root',
      format: '' as const,
      indent: 0,
      version: 1,
      direction: 'ltr' as const,
      children: [
        {
          type: 'paragraph',
          format: '' as const,
          indent: 0,
          version: 1,
          direction: 'ltr' as const,
          textFormat: 0,
          children: [{ type: 'text', text, format: 0, detail: 0, mode: 'normal', style: '', version: 1 }],
        },
      ],
    },
  }
}
