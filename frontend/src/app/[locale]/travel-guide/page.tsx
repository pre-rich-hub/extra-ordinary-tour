import { getCopy } from '@/i18n/copy-server'
import { setRequestLocale } from 'next-intl/server'
import { isLocale } from '@/i18n/routing'
import { buildPageMetadata } from '@/i18n/metadata'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/seo/json-ld'
import { pageGraph } from '@/lib/seo/schema'
import type { Metadata } from 'next'
import { PageHero } from '@/components/layout/page-hero'
import { getSiteSettings, pageImage } from '@/features/site/server/settings'
import { createPageText } from '@/features/site/page-text'
import { CtaBand } from '@/components/layout/cta-band'
import { GuideSections } from '@/components/layout/guide-sections'
import { SectionNav } from '@/components/ui/section-nav'
import { getTravelGuide } from '@/features/travel-guide/data/localized'
import { getEditedPage } from '@/features/site/server/pages'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()
  return buildPageMetadata(
    {
      title: copy('Ethiopia Travel Guide: Visas, Climate, Money and Tips'),
      description: copy(
        'Plan your trip to Ethiopia: when to go, what to pack, visas and the e-Visa, getting around, money, health, local etiquette, food and the public holiday calendar.',
      ),
    },
    '/travel-guide',
    locale,
  )
}

export default async function TravelGuidePage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()

  const sections = (await getEditedPage('travelGuide')) ?? getTravelGuide(locale)
  const crumbs = [
    { label: copy('Home'), href: '/' },
    { label: copy('Travel Guide') },
  ]

  const site = await getSiteSettings()
  const text = createPageText(site.text, copy)
  const hero = pageImage(site, 'travelGuide.hero')
  const cta = pageImage(site, 'travelGuide.cta')

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/travel-guide',
          locale,
          name: copy('What you need to know before visiting Ethiopia'),
          crumbs,
        })}
      />
      <PageHero
        eyebrow={text('travelGuide.hero.eyebrow')}
        title={text('travelGuide.hero.title')}
        lede={text('travelGuide.hero.lede')}
        image={hero.src}
        imageAlt={hero.custom ? '' : copy(
          'The Addis Ababa skyline seen from the green hills of the city',
        )}
        crumbs={crumbs}
      />
      <SectionNav items={sections.map(({ id, label }) => ({ id, label }))} />
      <GuideSections sections={sections} />
      <CtaBand
        title={text('travelGuide.cta.title')}
        text={text('travelGuide.cta.text')}
        primary={{ label: text('travelGuide.cta.primaryLabel'), href: text('travelGuide.cta.primaryHref') }}
        secondary={{
          label: text('travelGuide.cta.secondaryLabel'),
          href: text('travelGuide.cta.secondaryHref'),
        }}
        image={cta.src}
      />
    </>
  )
}
