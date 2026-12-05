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
import { CtaBand } from '@/components/layout/cta-band'
import { getSiteSettings, pageImage } from '@/features/site/server/settings'
import { createPageText, textGroup } from '@/features/site/page-text'
import { getEditedPage } from '@/features/site/server/pages'
import { companyValues, places, travelOfferings } from '@/features/about/data/about-lists'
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
  const text = createPageText((await getSiteSettings()).text, copy)
  return buildPageMetadata(
    {
      title: text('about.seo.title'),
      description: text('about.seo.description'),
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
  const text = createPageText(site.text, copy)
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
        image={hero}
        text={{
          eyebrow: text('about.hero.eyebrow'),
          title: text('about.hero.title'),
          titleAccent: text('about.hero.titleAccent'),
          lede: text('about.hero.lede'),
        }}
        stats={[
          { value: text('about.stats.yearsValue'), label: text('about.stats.yearsLabel') },
          { value: String(tours.length), label: text('about.stats.toursLabel') },
          { value: String(destinations.length), label: text('about.stats.placesLabel') },
          { value: text('about.stats.supportValue'), label: text('about.stats.supportLabel') },
        ]}
      />
      <AboutIntroduction
        text={{
          eyebrow: text('about.intro.eyebrow'),
          title: text('about.intro.title'),
          titleAccent: text('about.intro.titleAccent'),
          paragraphs: [text('about.intro.paragraph1'), text('about.intro.paragraph2')],
          quote: text('about.intro.quote'),
        }}
      />
      <FounderStory
        text={{
          eyebrow: text('about.founder.eyebrow'),
          title: text('about.founder.title'),
          paragraphs: [text('about.founder.paragraph1'), text('about.founder.paragraph2')],
          credentials: [1, 2, 3, 4].map((n) => text(`about.founder.credential${n}`)),
          name: text('about.founder.name'),
          role: text('about.founder.role'),
        }}
      />
      <PlacesMarquee places={(await getEditedPage('aboutPlaces')) ?? places} />
      <TravelOfferings
        tourCount={tours.length}
        offerings={(await getEditedPage('aboutOfferings')) ?? travelOfferings}
        text={textGroup(text, 'about.offerings', ['eyebrow', 'title', 'titleAccent'])}
      />
      <CompanyValues
        values={(await getEditedPage('aboutValues')) ?? companyValues}
        text={textGroup(text, 'about.values', ['eyebrow', 'title', 'titleAccent', 'text'])}
      />
      <GuestReviews testimonials={testimonials} />
      <CtaBand
        eyebrow={text('about.cta.eyebrow')}
        title={text('about.cta.title')}
        text={text('about.cta.text')}
        primary={{ label: text('about.cta.primaryLabel'), href: text('about.cta.primaryHref') }}
        secondary={{ label: text('about.cta.secondaryLabel'), href: text('about.cta.secondaryHref') }}
        image={cta.src}
      />
    </>
  )
}
