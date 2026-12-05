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
import { getDestinationsData } from '@/features/destinations/server/catalog'
import { DestinationCollection } from '@/features/destinations/components/destination-collection'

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
      title: copy(
        'Ethiopia Destinations: Lalibela, Simien, Danakil & Omo Valley',
      ),
      description: copy(
        'Ethiopia destinations: Lalibela, Gondar, Axum, the Simien and Bale Mountains, the Danakil Depression, Harar, the Omo Valley and its peoples, Addis Ababa and the country’s great festivals.',
      ),
    },
    '/destinations',
    locale,
  )
}

export default async function DestinationsPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()
  const destinations = await getDestinationsData(locale)

  const crumbs = [
    { label: copy('Home'), href: '/' },
    { label: copy('Destinations') },
  ]

  const site = await getSiteSettings()
  const text = createPageText(site.text, copy)
  const hero = pageImage(site, 'destinations.hero')
  const cta = pageImage(site, 'destinations.cta')

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/destinations',
          locale,
          type: 'CollectionPage',
          name: copy('Discover the Land of Origins'),
          crumbs,
        })}
      />
      <PageHero
        eyebrow={text('destinations.hero.eyebrow')}
        title={text('destinations.hero.title')}
        lede={text('destinations.hero.lede')}
        image={hero.src}
        imageAlt={hero.custom ? '' : copy(
          'The castle of Fasilides in the royal enclosure of Gondar',
        )}
        crumbs={crumbs}
        meta={[
          { label: copy('Destinations'), value: String(destinations.length) },
          { label: copy('UNESCO Sites'), value: '12' },
          { label: copy('Altitude Range'), value: copy('-116 to 4,550 m') },
          { label: copy('Best Months'), value: copy('Sep to Jul') },
        ]}
      />

      <DestinationCollection destinations={destinations} />

      <CtaBand
        title={text('destinations.cta.title')}
        text={text('destinations.cta.text')}
        secondary={{ label: text('destinations.cta.secondaryLabel'), href: text('destinations.cta.secondaryHref') }}
        image={cta.src}
      />
    </>
  )
}

export const revalidate = 604800
