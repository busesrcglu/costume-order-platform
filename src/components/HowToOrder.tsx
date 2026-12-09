import Link from 'next/link'

import { formatPriceShort } from '@/lib/format'

// "Nasıl sipariş verilir" şeridi. Sitede ödeme yok: sipariş talebi gelir, ödeme telefonda alınır.
export function HowToOrder({
  minOrderTotal,
  productionTime,
}: {
  minOrderTotal: number
  productionTime?: string | null
}) {
  const steps = [
    {
      title: 'Kostümü seçin',
      text: 'Her yaş grubu için ayrı adet girin. Bir sınıfın tamamını tek seferde ekleyebilirsiniz.',
    },
    {
      title: 'Sipariş talebi gönderin',
      text: `Minimum sipariş tutarı ${formatPriceShort(minOrderTotal)}. Sitede ödeme alınmaz, kart bilgisi istenmez.`,
    },
    {
      title: 'Sizi arayalım',
      text: `Siparişinizi telefonla teyit edip ödemeyi birlikte planlarız. Kostümler siparişe özel dikilir${
        productionTime ? ` (${productionTime})` : ''
      }.`,
    },
  ]

  return (
    <section aria-labelledby="nasil-siparis" className="border-y border-line bg-pearl">
      <div className="mx-auto max-w-site px-4 py-12 lg:px-10 lg:py-16">
        <h2 id="nasil-siparis" className="text-center text-[22px] font-normal lg:text-[24px]">
          Nasıl sipariş verilir?
        </h2>
        <ol className="mt-10 grid gap-8 sm:grid-cols-3 sm:gap-10">
          {steps.map((s, i) => (
            <li key={s.title} className="flex gap-4 sm:flex-col sm:items-center sm:text-center">
              <span
                aria-hidden="true"
                className="flex size-10 shrink-0 items-center justify-center rounded-full bg-rose text-[15px] font-semibold text-white"
              >
                {i + 1}
              </span>
              <div>
                <h3 className="text-[16px] font-semibold">{s.title}</h3>
                <p className="mt-1.5 text-[14px] leading-relaxed text-muted">{s.text}</p>
              </div>
            </li>
          ))}
        </ol>
        <p className="mt-10 text-center">
          <Link href="/siparis-nasil-verilir" className="text-[14px] text-rose underline underline-offset-2">
            Ayrıntılı bilgi ve sık sorulan sorular
          </Link>
        </p>
      </div>
    </section>
  )
}
