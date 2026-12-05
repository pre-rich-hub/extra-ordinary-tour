import type { GuideSection } from '@/components/layout/guide-sections'
import type { LegalDocument } from '@/features/legal/types'
import { termsAndConditions } from '@/features/legal/data/terms-and-conditions'
import { privacyPolicy } from '@/features/legal/data/privacy-policy'
import { travelGuide } from '@/features/travel-guide/data/travel-guide'
import { aboutEthiopia } from '@/features/about-ethiopia/data/about-ethiopia'

// Content pages the admin can rewrite on the Pages screen. The text bundled
// with the website is each page's original; once the admin saves a change,
// the backend's copy is shown instead. Keys must match the backend's list.
export type PageContent = {
  termsAndConditions: LegalDocument
  privacyPolicy: LegalDocument
  travelGuide: GuideSection[]
  aboutEthiopia: GuideSection[]
}

export type PageKey = keyof PageContent

export const pageOriginals: PageContent = {
  termsAndConditions,
  privacyPolicy,
  travelGuide,
  aboutEthiopia,
}

export const editablePages: {
  key: PageKey
  name: string
  path: string
  kind: 'legal' | 'guide'
  description: string
}[] = [
  {
    key: 'travelGuide',
    name: 'Travel Guide',
    path: '/travel-guide',
    kind: 'guide',
    description: 'When to go, packing, visas, money, health, etiquette, food and holidays.',
  },
  {
    key: 'aboutEthiopia',
    name: 'About Ethiopia',
    path: '/about-ethiopia',
    kind: 'guide',
    description: 'Overview, history, culture, nature and the other chapters about the country.',
  },
  {
    key: 'termsAndConditions',
    name: 'Terms & Conditions',
    path: '/terms-and-conditions',
    kind: 'legal',
    description: 'Booking, payment, cancellation and refund terms.',
  },
  {
    key: 'privacyPolicy',
    name: 'Privacy Policy',
    path: '/privacy-policy',
    kind: 'legal',
    description: 'How guest information is collected, used and protected.',
  },
]

export function isPageKey(value: string): value is PageKey {
  return value in pageOriginals
}

function stable(value: unknown): string {
  if (Array.isArray(value)) return `[${value.map(stable).join(',')}]`
  if (value && typeof value === 'object') {
    return `{${Object.entries(value)
      .filter(([, v]) => v !== undefined)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([k, v]) => `${JSON.stringify(k)}:${stable(v)}`)
      .join(',')}}`
  }
  return JSON.stringify(value)
}

/** True when two versions of a page hold the same content. */
export function samePage(a: unknown, b: unknown): boolean {
  return stable(a) === stable(b)
}
