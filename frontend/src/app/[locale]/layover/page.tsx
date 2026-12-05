import { getCopy } from '@/i18n/copy-server'
import { setRequestLocale } from 'next-intl/server'
import { isLocale } from '@/i18n/routing'
import { buildPageMetadata } from '@/i18n/metadata'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/seo/json-ld'
import { pageGraph } from '@/lib/seo/schema'
import type { Metadata } from 'next'
import { getLayoverPackagesData } from '@/features/layover/server/catalog'
import { PageHero } from '@/components/layout/page-hero'
import { getSiteSettings, pageImage } from '@/features/site/server/settings'
import { createPageText } from '@/features/site/page-text'
import { CtaBand } from '@/components/layout/cta-band'
import { hasPrice, priceShort } from '@/features/tours/lib/format'
import { LayoverPackages } from '@/features/layover/components/layover-packages'
import { LayoverAssurances } from '@/features/layover/components/layover-assurances'
import { LayoverEnquiry } from '@/features/layover/components/layover-enquiry'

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
      title: copy('Addis Ababa Layover Tours'),
      description: copy(
        'Private 6, 12, 24 and 48-hour layover tours from Bole International. Met at the gate, visa on arrival, back at check-in with time to spare.',
      ),
    },
    '/layover',
    locale,
  )
}
// The catalog is API-backed and the admin is the source of truth. Render per
// request so a newly created package appears on the next page load.
export const dynamic = 'force-dynamic'

export default async function LayoverPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()

  const packages = await getLayoverPackagesData(locale)
  const packageCount = packages.length
  const shortest = packages[0]?.hours ?? copy('6 Hours')
  const from = packages[0]?.price ?? copy('On request')

  const crumbs = [
    { label: copy('Home'), href: '/' },
    { label: copy('Layover Tours') },
  ]

  const site = await getSiteSettings()
  const text = createPageText(site.text, copy)
  const hero = pageImage(site, 'layover.hero')
  const cta = pageImage(site, 'layover.cta')

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/layover',
          locale,
          name: copy('Six hours in Addis is more than a stopover'),
          crumbs,
        })}
      />
      <PageHero
        eyebrow={text('layover.hero.eyebrow')}
        title={text('layover.hero.title')}
        lede={text('layover.hero.lede')}
        image={hero.src}
        imageAlt={hero.custom ? '' : copy(
          'An Ethiopian Airlines plane over the runway, with the airport terminal behind',
        )}
        crumbs={crumbs}
        metaStyle="chips"
        meta={[
          { label: copy('Packages'), value: String(packageCount) },
          { label: copy('Shortest'), value: shortest },
          {
            label: hasPrice(from) ? copy('Starting from') : copy('Price'),
            value: hasPrice(from) ? priceShort(from) : from,
          },
          { label: copy('Airport'), value: copy('Bole (ADD)') },
        ]}
      />

      {/* Packages */}
      <LayoverPackages packages={packages} />

      {/* Assurances */}
      <LayoverAssurances />

      {/* Enquiry */}
      <LayoverEnquiry packages={packages} />

      <CtaBand
        title={text('layover.cta.title')}
        text={text('layover.cta.text')}
        primary={{ label: text('layover.cta.primaryLabel'), href: text('layover.cta.primaryHref') }}
        secondary={{ label: text('layover.cta.secondaryLabel'), href: text('layover.cta.secondaryHref') }}
        image={cta.src}
      />
    </>
  )
}
