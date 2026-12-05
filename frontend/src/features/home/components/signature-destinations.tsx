import { useLocale } from 'next-intl'
import type { AppLocale } from '@/i18n/routing'
import { Reveal } from '@/components/ui/reveal'
import { SectionHeading } from '@/components/ui/section-heading'
import { DestinationFeatureCard } from '@/features/destinations/components/destination-card'
import { LinkButton } from '@/components/ui/link-button'
import { getDestinations } from '@/features/destinations/data/localized'
import type { Destination } from '@/features/destinations/types'

export function SignatureDestinations({
  destinations: provided,
  text,
}: {
  destinations?: Destination[]
  /** Already translated, or the admin's own text. */
  text: { eyebrow: string; title: string; text: string; button: string }
}) {

  const staticDestinations = getDestinations(useLocale() as AppLocale)
  const destinations = provided ?? staticDestinations

  const featured = destinations.slice(0, 6)

  return (
    <section id="destinations" className="bg-muted/50 py-20 sm:py-24 lg:py-32">
      <div className="shell">
        <SectionHeading
          eyebrow={text.eyebrow}
          eyebrowHref="/destinations"
          compactOnMobile
          title={text.title}
          aside={text.text}
        />

        <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3 lg:gap-6">
          {featured.map((d, i) => (
            <Reveal key={d.slug} delay={(i % 3) * 120}>
              <DestinationFeatureCard destination={d} />
            </Reveal>
          ))}
        </div>

        <Reveal className="mt-12 flex justify-center sm:mt-14">
          <LinkButton href="/destinations" variant="outline">
            {text.button}
          </LinkButton>
        </Reveal>
      </div>
    </section>
  )
}
