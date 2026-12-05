import { getCopy } from '@/i18n/copy-server'
import { setRequestLocale } from 'next-intl/server'
import type { Metadata } from 'next'
import { notFound } from 'next/navigation'
import { isLocale } from '@/i18n/routing'
import { buildPageMetadata } from '@/i18n/metadata'
import { PageHero } from '@/components/layout/page-hero'
import { JsonLd } from '@/components/seo/json-ld'
import { pageGraph } from '@/lib/seo/schema'
import { site } from '@/lib/seo/entities'
import { LegalDocument } from '../components/legal-document'
import { getLegalDocument, type LegalDocumentKey } from '../data/localized'
import { getEditedPage } from '@/features/site/server/pages'

type Params = { params: Promise<{ locale: string }> }

const heroes: Record<LegalDocumentKey, { image: string; alt: string }> = {
  privacyPolicy: {
    image:
      'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/v1793090614/gheralta-hawzen-range.webp',
    alt: 'The Gheralta mountains rising above the plain near Hawzen',
  },
  termsAndConditions: {
    image:
      'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/lalibela-landscape.jpg',
    alt: 'The highland landscape around Lalibela',
  },
}

export async function legalMetadata(
  { params }: Params,
  path: string,
  label: string,
  description: string,
): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()
  return buildPageMetadata(
    { title: copy(label), description: copy(description) },
    path,
    locale,
  )
}

export async function LegalPage({
  params,
  path,
  label,
  document,
}: Params & { path: string; label: string; document: LegalDocumentKey }) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()
  const crumbs = [{ label: copy('Home'), href: '/' }, { label: copy(label) }]
  // Text the admin rewrote is English only until it is translated again.
  const edited = await getEditedPage(document)
  const { document: legal, translated } = edited
    ? { document: edited, translated: false }
    : getLegalDocument(document, locale)

  return (
    <>
      <JsonLd data={pageGraph({ path, locale, name: legal.title, crumbs })} />
      <PageHero
        eyebrow={site.name}
        title={copy(label)}
        image={heroes[document].image}
        imageAlt={copy(heroes[document].alt)}
        crumbs={crumbs}
      />
      <LegalDocument document={legal} translated={translated} />
    </>
  )
}
