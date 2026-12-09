/**
 * Marka görsellerini üretir: varsayılan paylaşım görseli (public/og.png) ve iPhone ana ekran ikonu
 * (src/app/(frontend)/apple-icon.png). Marka adı değişince (src/lib/site.ts) tekrar çalıştır:
 *
 *   pnpm brand:assets
 *
 * Yazı sistemdeki DejaVu Sans ile çizilir (Türkçe karakterleri destekler).
 */
import path from 'path'
import sharp from 'sharp'
import { fileURLToPath } from 'url'

import { site } from '../lib/site'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..')
const esc = (s: string) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')

const pearl = (cx: number, cy: number, r: number) => `
  <circle cx="${cx}" cy="${cy}" r="${r}" fill="#eadcd8" stroke="#d3bcc0" stroke-width="${r / 22}"/>
  <circle cx="${cx - r * 0.09}" cy="${cy - r * 0.14}" r="${r * 0.7}" fill="#f6efea"/>
  <circle cx="${cx - r * 0.27}" cy="${cy - r * 0.36}" r="${r * 0.26}" fill="#ffffff"/>`

const og = `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630">
  <rect width="1200" height="630" fill="#f8f5f1"/>
  <rect x="0" y="600" width="1200" height="30" fill="#a3596a"/>
  ${pearl(600, 200, 70)}
  <text x="600" y="380" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="88" font-weight="bold" fill="#a3596a">${esc(site.name)}</text>
  <text x="600" y="460" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="40" fill="#1f1b19">${esc(site.tagline)}</text>
  <text x="600" y="530" text-anchor="middle" font-family="DejaVu Sans, sans-serif" font-size="28" fill="#6b6460">Okul ve kreşlere toplu sipariş</text>
</svg>`

const appleIcon = `<svg xmlns="http://www.w3.org/2000/svg" width="180" height="180">
  <rect width="180" height="180" fill="#a3596a"/>
  <circle cx="90" cy="93" r="54" fill="#f6efea"/>
  <circle cx="73" cy="76" r="18" fill="#ffffff"/>
</svg>`

await sharp(Buffer.from(og)).png().toFile(path.join(root, 'public/og.png'))
await sharp(Buffer.from(appleIcon)).png().toFile(path.join(root, 'src/app/(frontend)/apple-icon.png'))
console.log('Üretildi: public/og.png, src/app/(frontend)/apple-icon.png')
