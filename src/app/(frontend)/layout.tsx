import React from 'react'
import type { Metadata } from 'next'
import '@fontsource-variable/nunito'
import './globals.css'

import { AnnouncementBar } from '@/components/AnnouncementBar'
import { CartSync } from '@/components/CartSync'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { site } from '@/lib/site'

// Sayfalar önbellekten sunulur; admin'de kayıt yapılınca src/hooks/revalidateSite.ts
// bütün siteyi anında yeniler. Bu yüzden burada süreli yenileme (revalidate) yok.

export const metadata: Metadata = {
  // canonical ve OG adresleri bu adrese göre tam URL'e çevrilir
  metadataBase: process.env.NEXT_PUBLIC_SERVER_URL
    ? new URL(process.env.NEXT_PUBLIC_SERVER_URL)
    : undefined,
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description:
    '23 Nisan, milli bayramlar ve okul gösterileri için çocuk gösteri kostümleri. Okul ve kreşlere toplu sipariş.',
  // Varsayılan paylaşım görseli (WhatsApp, Instagram vb.). Üretmek için: pnpm brand:assets
  openGraph: {
    type: 'website',
    locale: 'tr_TR',
    siteName: site.name,
    images: [{ url: '/og.png', width: 1200, height: 630, alt: site.name }],
  },
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="flex min-h-dvh flex-col">
        <AnnouncementBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
        <CartSync />
      </body>
    </html>
  )
}
