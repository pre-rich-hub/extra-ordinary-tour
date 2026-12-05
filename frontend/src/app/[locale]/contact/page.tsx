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
import { createPageText, textGroup } from '@/features/site/page-text'
import { getEditedPage, getPromisesData } from '@/features/site/server/pages'
import { faqItems } from '@/features/contact/data/faq'
import { Reveal } from '@/components/ui/reveal'
import { EnquiryForm } from '@/features/enquiry/components/enquiry-form'
import { ContactDetails } from '@/features/contact/components/contact-details'
import { PlanningSteps } from '@/features/contact/components/planning-steps'
import { ReviewHighlights } from '@/features/reviews/components/review-highlights'
import { ContactFaq } from '@/features/contact/components/contact-faq'
import { ContactPromises } from '@/features/contact/components/contact-promises'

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
      title: text('contact.seo.title'),
      description: text('contact.seo.description'),
    },
    '/contact',
    locale,
  )
}

export default async function ContactPage({
  params,
}: {
  params: Promise<{ locale: string }>
}) {
  const { locale } = await params
  if (!isLocale(locale)) notFound()
  setRequestLocale(locale)
  const copy = await getCopy()

  const crumbs = [
    { label: copy('Home'), href: '/' },
    { label: copy('Contact') },
  ]

  const site = await getSiteSettings()
  const text = createPageText(site.text, copy)
  const hero = pageImage(site, 'contact.hero')

  return (
    <>
      <JsonLd
        data={pageGraph({
          path: '/contact',
          locale,
          type: 'ContactPage',
          name: copy('Let’s begin your extraordinary journey'),
          crumbs,
        })}
      />
      <PageHero
        eyebrow={text('contact.hero.eyebrow')}
        title={text('contact.hero.title')}
        lede={text('contact.hero.lede')}
        image={hero.src}
        imageAlt={hero.custom ? '' : copy(
          'The escarpment of the Simien Mountains in the Ethiopian highlands',
        )}
        crumbs={crumbs}
        meta={[
          { label: text('contact.stats.replyLabel'), value: text('contact.stats.replyValue') },
          { label: text('contact.stats.baseLabel'), value: text('contact.stats.baseValue') },
          { label: text('contact.stats.supportLabel'), value: text('contact.stats.supportValue') },
          { label: text('contact.stats.toursLabel'), value: text('contact.stats.toursValue') },
        ]}
      />

      {/* Form + details */}
      <section className="shell grid gap-12 py-16 sm:py-20 lg:grid-cols-[1fr_1.15fr] lg:gap-20 lg:py-28">
        <ContactDetails />

        <Reveal delay={120}>
          <EnquiryForm />
        </Reveal>
      </section>

      {/* Process */}
      <PlanningSteps />

      {/* Reviews */}
      <ReviewHighlights />

      {/* Planning questions */}
      <ContactFaq
        items={(await getEditedPage('contactFaq')) ?? faqItems}
        text={textGroup(text, 'contact.faq', ['eyebrow', 'title'])}
      />

      {/* Promises */}
      <ContactPromises promises={await getPromisesData(locale)} />
    </>
  )
}
