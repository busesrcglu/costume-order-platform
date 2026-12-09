import type { Metadata } from 'next'
import React from 'react'
import '@fontsource-variable/nunito'
import '../(frontend)/globals.css'

// Yazdırma sayfaları için sade kök layout: site menüsü ve alt bilgisi yok.
export const metadata: Metadata = { robots: { index: false, follow: false } }

export default function PrintLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="tr">
      <body className="bg-white text-ink">{children}</body>
    </html>
  )
}
