import { getCopy } from '@/i18n/copy-server'
import { setRequestLocale } from 'next-intl/server'
import { isLocale } from '@/i18n/routing'
import { buildPageMetadata } from '@/i18n/metadata'
import { notFound } from 'next/navigation'
import { JsonLd } from '@/components/seo/json-ld'
import { pageGraph, schemaIds } from '@/lib/seo/schema'
import type { Metadata } from 'next'
import { getToursData } from '@/features/tours/server/catalog'
import { getDestinationsData } from '@/features/destinations/server/catalog'
import { getTestimonialsData } from '@/features/reviews/server/catalog'
import { slogan } from '@/config/site'
import { CtaBand } from '@/components/layout/cta-band'
import { getSiteSettings, pageImage } from '@/features/site/server/settings'
import { AboutHero } from '@/features/about/components/about-hero'
import { AboutIntroduction } from '@/features/about/components/about-introduction'
import { FounderStory } from '@/features/about/components/founder-story'
import { PlacesMarquee } from '@/features/about/components/places-marquee'
import { TravelOfferings } from '@/features/about/components/travel-offerings'
import { CompanyValues } from '@/features/about/components/company-values'
import { GuestReviews } from '@/features/about/components/guest-reviews'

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
      title: copy('About Us: A Local Ethiopia Tour Operator in Lalibela'),
      description: copy(
        'Extraordinary Ethiopia Tours is a locally based Ethiopia tour operator founded in Lalibela, offering private and group tours across the historic north, the Omo Valley, the Danakil, the Simien and Bale Mountains and beyond.',
      ),
    },
    '/about',
    locale,
  )
}

export default async function AboutPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()
  const [tours, destinations, testimonials] = await Promise.all([
    getToursData(locale),
    getDestinationsData(locale),
    getTestimonialsData(locale),
  ])

  const site = await getSiteSettings()
  const hero = pageImage(site, 'about.hero')
  const cta = pageImage(site, 'about.cta')

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/about',
          locale,
          type: 'AboutPage',
          name: copy('About Us'),
          about: { '@id': schemaIds.organization },
        })}
      />
      <AboutHero
        tourCount={tours.length}
        destinationCount={destinations.length}
        image={hero}
      />
      <AboutIntroduction />
      <FounderStory />
      <PlacesMarquee />
      <TravelOfferings tourCount={tours.length} />
      <CompanyValues />
      <GuestReviews testimonials={testimonials} />
      <CtaBand
        eyebrow={copy(slogan)}
        title={copy('Start with a conversation')}
        text={copy(
          'Tell us how much time you have and what draws you to Ethiopia. Our team in Lalibela will reply within a day with honest advice and a first outline of your journey.',
        )}
        primary={{ label: copy('Plan your journey'), href: '/contact' }}
        secondary={{ label: copy('Browse tours'), href: '/tours' }}
        image={cta.src}
      />
    </>
  )
}
