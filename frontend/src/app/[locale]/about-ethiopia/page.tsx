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
import { getAboutEthiopia } from '@/features/about-ethiopia/data/localized'
import { getEditedPage } from '@/features/site/server/pages'
import {
  MajorDestinations,
  majorDestinationSlugs,
} from '@/features/about-ethiopia/components/major-destinations'
import { getDestinationsData } from '@/features/destinations/server/catalog'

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
      title: copy('About Ethiopia: History, Culture, Geography and Traditions'),
      description: copy(
        'Discover Ethiopia, the Land of Origins: its 3,000-year history, landscapes from the Simien Mountains to the Danakil, more than 80 ethnic groups, ancient faiths, coffee culture and major travel destinations.',
      ),
    },
    '/about-ethiopia',
    locale,
  )
}

export default async function AboutEthiopiaPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()

  const sections =
    (await getEditedPage('aboutEthiopia')) ?? getAboutEthiopia(locale)
  const destinations = await getDestinationsData(locale)
  const featured = majorDestinationSlugs.flatMap(
    (slug) => destinations.find((d) => d.slug === slug) ?? [],
  )
  const crumbs = [
    { label: copy('Home'), href: '/' },
    { label: copy('About Ethiopia') },
  ]

  const site = await getSiteSettings()
  const text = createPageText(site.text, copy)
  const hero = pageImage(site, 'aboutEthiopia.hero')
  const cta = pageImage(site, 'aboutEthiopia.cta')

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/about-ethiopia',
          locale,
          name: copy('Welcome to Ethiopia, the Land of Origins'),
          crumbs,
        })}
      />
      <PageHero
        eyebrow={text('aboutEthiopia.hero.eyebrow')}
        title={text('aboutEthiopia.hero.title')}
        lede={text('aboutEthiopia.hero.lede')}
        image={hero.src}
        imageAlt={hero.custom ? '' : copy(
          'The cross-shaped Church of St George carved into the rock at Lalibela',
        )}
        crumbs={crumbs}
      />
      <SectionNav
        items={[
          ...sections.map(({ id, label }) => ({ id, label })),
          { id: 'destinations', label: copy('Destinations') },
        ]}
      />
      <GuideSections sections={sections} />
      <MajorDestinations destinations={featured} />
      <CtaBand
        title={text('aboutEthiopia.cta.title')}
        text={text('aboutEthiopia.cta.text')}
        primary={{ label: text('aboutEthiopia.cta.primaryLabel'), href: text('aboutEthiopia.cta.primaryHref') }}
        secondary={{
          label: text('aboutEthiopia.cta.secondaryLabel'),
          href: text('aboutEthiopia.cta.secondaryHref'),
        }}
        image={cta.src}
      />
    </>
  )
}
