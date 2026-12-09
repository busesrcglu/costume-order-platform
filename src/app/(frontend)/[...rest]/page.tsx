import { notFound } from 'next/navigation'

// Sitede karşılığı olmayan her adres buraya düşer ve Türkçe 404 sayfasını
// (not-found.tsx) sitenin üst menüsü ve alt bilgisiyle birlikte gösterir.
// Uygulamada iki ayrı kök layout (site ve admin) olduğu için Next'in varsayılan
// 404'ü bizim tasarımımızı kullanamıyor; bu yol onun yerine geçiyor.
// /admin ve /api adresleri daha belirgin oldukları için buraya gelmez.
export default function CatchAll() {
  notFound()
}
