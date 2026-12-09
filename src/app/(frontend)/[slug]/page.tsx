import type { Metadata } from 'next'
import { notFound } from 'next/navigation'

import { Breadcrumb } from '@/components/Breadcrumb'
import { ContactInfo } from '@/components/ContactInfo'
import { RichText } from '@/components/RichText'
import { getAllPageSlugs, getPageBySlug, getSiteSettings } from '@/lib/payload'
import { richTextToPlain, truncate } from '@/lib/richtext'

type Props = { params: Promise<{ slug: string }> }

// Admin'deki "Sayfalar": /hakkimizda, /kvkk-aydinlatma-metni ...
// Olmayan tek parçalı adresler de buraya gelir ve 404 olur.
export async function generateStaticParams() {
  const slugs = await getAllPageSlugs()
  return slugs.map((slug) => ({ slug }))
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  if (!page) return {}
  return {
    title: page.title,
    description: truncate(richTextToPlain(page.content)) || undefined,
    alternates: { canonical: `/${page.slug}` },
  }
}

export default async function StaticPage({ params }: Props) {
  const { slug } = await params
  const page = await getPageBySlug(slug)
  if (!page) notFound()
  const settings = page.showContactInfo ? await getSiteSettings() : null

  return (
    <div className="mx-auto max-w-3xl px-4 lg:px-10">
      <div className="pt-6">
        <Breadcrumb items={[{ label: 'Ana Sayfa', href: '/' }, { label: page.title }]} />
      </div>
      <h1 className="mt-6 text-[28px] font-normal lg:text-[30px]">{page.title}</h1>
      <RichText data={page.content} className="mt-8" />
      {settings && (
        <section aria-label="İletişim bilgileri" className="mt-10 rounded-lg bg-pearl p-6">
          <ContactInfo settings={settings} />
        </section>
      )}
    </div>
  )
}
