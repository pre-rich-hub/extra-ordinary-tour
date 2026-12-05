import { getCopy } from '@/i18n/copy-server'
import { setRequestLocale } from 'next-intl/server'
import { isLocale } from '@/i18n/routing'
import { buildPageMetadata } from '@/i18n/metadata'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/seo/json-ld'
import { pageGraph } from '@/lib/seo/schema'
import type { Metadata } from 'next'
import { getToursData } from '@/features/tours/server/catalog'
import { PageHero } from '@/components/layout/page-hero'
import { getSiteSettings, pageImage } from '@/features/site/server/settings'
import { createPageText } from '@/features/site/page-text'
import { SectionHeading } from '@/components/ui/section-heading'
import { ToursGrid } from '@/features/tours/components/tours-grid'
import { toCardData } from '@/features/tours/types'
import { CtaBand } from '@/components/layout/cta-band'
import { getPromisesData } from '@/features/site/server/pages'
import { JourneyPromises } from '@/features/tours/components/journey-promises'

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>
}): Promise<Metadata> {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()
  const text = createPageText((await getSiteSettings()).text, copy)
  return buildPageMetadata(
    {
      title: text('tours.seo.title'),
      description: text('tours.seo.description'),
    },
    '/tours',
    locale,
  )
}

export default async function ToursPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()

  const tours = await getToursData(locale)

  const crumbs = [{ label: copy('Home'), href: '/' }, { label: copy('Tours') }]

  const site = await getSiteSettings()
  const text = createPageText(site.text, copy)
  const hero = pageImage(site, 'tours.hero')
  const cta = pageImage(site, 'tours.cta')

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/tours',
          locale,
          type: 'CollectionPage',
          name: copy('Every way to experience Ethiopia'),
          crumbs,
        })}
      />
      <PageHero
        eyebrow={text('tours.hero.eyebrow')}
        title={text('tours.hero.title')}
        lede={text('tours.hero.lede')}
        image={hero.src}
        imageAlt={hero.custom ? '' : copy(
          'Bete Giyorgis, the rock-hewn Church of St George in Lalibela, standing in the trench carved around it',
        )}
        crumbs={crumbs}
        meta={[
          { label: copy('Journeys'), value: String(tours.length) },
          { label: text('tours.stats.lengthLabel'), value: text('tours.stats.lengthValue') },
          { label: text('tours.stats.groupSizeLabel'), value: text('tours.stats.groupSizeValue') },
          { label: text('tours.stats.guidingLabel'), value: text('tours.stats.guidingValue') },
        ]}
      />

      {/* All journeys */}
      <section className="shell py-16 sm:py-20 lg:py-28">
        <SectionHeading
          eyebrow={copy('The Collection')}
          title={copy('Every journey we run')}
          aside={copy(
            'Browse by category, from day trips and coffee tours to the Danakil Depression and the Omo Valley. Any of these journeys can be lengthened, shortened or combined.',
          )}
        />
        <ToursGrid tours={tours.map(toCardData)} />
      </section>

      {/* Create your own */}
      <CtaBand
        title={text('tours.cta.title')}
        text={text('tours.cta.text')}
        secondary={{ label: text('tours.cta.secondaryLabel'), href: text('tours.cta.secondaryHref') }}
        image={cta.src}
      />

      {/* Promises */}
      <JourneyPromises promises={await getPromisesData(locale)} />
    </>
  )
}

export const revalidate = 604800
