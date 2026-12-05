import { getLocale } from 'next-intl/server'
import type { AppLocale } from '@/i18n/routing'
import { getWhyUsData } from '@/features/site/server/pages'
import { WhyTravelClient, type WhyTravelText } from './why-travel-client'
export async function WhyTravel({ text }: { text: WhyTravelText }) {
  const locale = (await getLocale()) as AppLocale
  return <WhyTravelClient whyUs={await getWhyUsData(locale)} text={text} />
}
