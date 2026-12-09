import { postgresAdapter } from '@payloadcms/db-postgres'
import { nodemailerAdapter } from '@payloadcms/email-nodemailer'
import { lexicalEditor } from '@payloadcms/richtext-lexical'
import { tr } from '@payloadcms/translations/languages/tr'
import path from 'path'
import { buildConfig } from 'payload'
import { fileURLToPath } from 'url'
import sharp from 'sharp'

import { AgeGroups } from './collections/AgeGroups'
import { Categories } from './collections/Categories'
import { Media } from './collections/Media'
import { Orders } from './collections/Orders'
import { Pages } from './collections/Pages'
import { Products } from './collections/Products'
import { Users } from './collections/Users'
import { SiteSettings } from './globals/SiteSettings'
import { site } from './lib/site'
import { migrations } from './migrations'

const filename = fileURLToPath(import.meta.url)
const dirname = path.dirname(filename)

// SMTP tanımlıysa e-postalar gerçekten gönderilir; değilse Payload e-postayı konsola yazar.
// Not: SMTP olmadan nodemailerAdapter() çağrılmamalı, yoksa yurt dışındaki bir test
// servisine (ethereal.email) hesap açmaya çalışır.
const smtpPort = Number(process.env.SMTP_PORT || 587)
const email = process.env.SMTP_HOST
  ? nodemailerAdapter({
      defaultFromAddress: process.env.SMTP_FROM || process.env.SMTP_USER || '',
      defaultFromName: site.name,
      transportOptions: {
        host: process.env.SMTP_HOST,
        port: smtpPort,
        secure: smtpPort === 465,
        auth: process.env.SMTP_USER ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS } : undefined,
      },
    })
  : undefined

export default buildConfig({
  serverURL: process.env.NEXT_PUBLIC_SERVER_URL || '',
  admin: {
    user: Users.slug,
    importMap: {
      baseDir: path.resolve(dirname),
    },
    meta: {
      titleSuffix: ` · ${site.name} Yönetim`,
    },
    dateFormat: 'dd.MM.yyyy HH:mm',
    // Gravatar yerine yerel ikon: yöneticilerin e-postası dış servise gitmesin
    avatar: 'default',
    components: {
      // Sol menünün üstünde "Yeni siparişler" rozeti
      beforeNavLinks: ['/components/admin/NewOrdersNavLink#NewOrdersNavLink'],
    },
  },
  // Admin paneli yalnızca Türkçe
  i18n: {
    supportedLanguages: { tr },
    fallbackLanguage: 'tr',
    // Payload'ın Türkçe çevirisinde yanlış/eksik kalanlar (arama kutusu "sırala" diyordu, "or"/"of" İngilizceydi)
    translations: {
      tr: {
        general: {
          searchBy: '{{label}} ile ara',
          or: 'veya',
          of: '/',
        },
        upload: {
          dragAndDrop: 'dosyayı buraya sürükleyip bırakın',
        },
      },
    },
  },
  // Admin menüsündeki sıra bu listedeki sırayı izler
  collections: [Orders, Products, Categories, AgeGroups, Pages, Media, Users],
  globals: [SiteSettings],
  email,
  editor: lexicalEditor(),
  secret: process.env.PAYLOAD_SECRET || '',
  typescript: {
    outputFile: path.resolve(dirname, 'payload-types.ts'),
  },
  db: postgresAdapter({
    pool: {
      connectionString: process.env.DATABASE_URL || '',
    },
    // Şema değişiklikleri sadece migration ile (src/migrations). Koleksiyon değiştirince:
    //   pnpm payload migrate:create <kisa-ad>   -> dosyayı oluşturur (commit'le)
    //   pnpm payload migrate                    -> yerel veritabanına uygular
    push: false,
    // Yayında sunucu açılırken bekleyen migration'ları kendiliğinden uygular
    prodMigrations: migrations,
  }),
  sharp,
  plugins: [],
})
