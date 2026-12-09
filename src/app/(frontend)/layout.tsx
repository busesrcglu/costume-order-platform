import React from 'react'
import type { Metadata } from 'next'
import '@fontsource-variable/nunito'
import './globals.css'

import { AnnouncementBar } from '@/components/AnnouncementBar'
import { Footer } from '@/components/Footer'
import { Header } from '@/components/Header'
import { site } from '@/lib/site'

// Sayfalar en geç 60 saniyede bir yenilenir (admin'deki değişiklikler siteye yansır).
// Gün 4'te bunu "kaydedince anında yenile" şeklinde iyileştireceğiz.
export const revalidate = 60

export const metadata: Metadata = {
  title: {
    default: `${site.name} | ${site.tagline}`,
    template: `%s | ${site.name}`,
  },
  description:
    '23 Nisan, milli bayramlar ve okul gösterileri için çocuk gösteri kostümleri. Okul ve kreşlere toplu sipariş.',
}

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="flex min-h-dvh flex-col">
        <AnnouncementBar />
        <Header />
        <main className="flex-1">{children}</main>
        <Footer />
      </body>
    </html>
  )
}
