import { getLocale } from 'next-intl/server'
import type { AppLocale } from '@/i18n/routing'
import { getWhyUs } from '@/features/about/data/localized'
import { WhyTravelClient, type WhyTravelText } from './why-travel-client'
export async function WhyTravel({ text }: { text: WhyTravelText }) {
  const locale = (await getLocale()) as AppLocale
  return <WhyTravelClient whyUs={getWhyUs(locale)} text={text} />
}
