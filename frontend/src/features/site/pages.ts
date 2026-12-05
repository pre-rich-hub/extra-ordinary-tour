import type { GuideSection } from '@/components/layout/guide-sections'
import type { LegalDocument } from '@/features/legal/types'
import { termsAndConditions } from '@/features/legal/data/terms-and-conditions'
import { privacyPolicy } from '@/features/legal/data/privacy-policy'
import { travelGuide } from '@/features/travel-guide/data/travel-guide'
import { aboutEthiopia } from '@/features/about-ethiopia/data/about-ethiopia'
import { faqItems, type FaqItem } from '@/features/contact/data/faq'
import {
  companyValues,
  places,
  travelOfferings,
  type CompanyValue,
  type Place,
  type TravelOffering,
} from '@/features/about/data/about-lists'
import { experiences, type Experience } from '@/features/home/data/experiences'
import { whyUs } from '@/features/about/data/company'

// Content pages the admin can rewrite on the Pages screen. The text bundled
// with the website is each page's original; once the admin saves a change,
// the backend's copy is shown instead. Keys must match the backend's list.
export type PageContent = {
  termsAndConditions: LegalDocument
  privacyPolicy: LegalDocument
  travelGuide: GuideSection[]
  aboutEthiopia: GuideSection[]
  homeWhyUs: (typeof whyUs)[number][]
  homeExperiences: Experience[]
  aboutOfferings: TravelOffering[]
  aboutValues: CompanyValue[]
  aboutPlaces: Place[]
  contactFaq: FaqItem[]
}

export type PageKey = keyof PageContent

export const pageOriginals: PageContent = {
  termsAndConditions,
  privacyPolicy,
  travelGuide,
  aboutEthiopia,
  homeWhyUs: whyUs,
  homeExperiences: experiences,
  aboutOfferings: travelOfferings,
  aboutValues: companyValues,
  aboutPlaces: places,
  contactFaq: faqItems,
}

/** One editable property of every item in a list page. */
export type ListField = {
  name: string
  label: string
  kind: 'text' | 'long' | 'image' | 'link'
  optional?: boolean
  hint?: string
}

export type ListItem = Record<string, string | undefined>

export type EditablePage = {
  key: PageKey
  name: string
  path: string
  kind: 'legal' | 'guide' | 'list'
  description: string
  /** For lists: what each item holds, the noun for one item, and whether items can be added or removed. */
  list?: { fields: ListField[]; item: string; fixed?: boolean; title: string }
}

const link = (label: string): ListField => ({
  name: 'href',
  label,
  kind: 'link',
  hint: 'A page on this site such as /tours/5-day-simien-mountains-trek, or a full https:// address.',
})

export const editablePages: EditablePage[] = [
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
  {
    key: 'homeWhyUs',
    name: 'Home: Why travel with us',
    path: '/',
    kind: 'list',
    description:
      'The seven reasons to travel with you. The homepage shows Local, Tailored and Explore; the Tours and Contact pages show the first four titles and short texts.',
    list: {
      item: 'reason',
      fixed: true,
      title: 'title',
      fields: [
        { name: 'title', label: 'Title', kind: 'text' },
        { name: 'text', label: 'Short text', kind: 'long', hint: 'Shown on the Tours and Contact pages.' },
        { name: 'body', label: 'Longer homepage text', kind: 'long', optional: true, hint: 'Shown on the homepage instead of the short text, when filled in.' },
        { name: 'image', label: 'Photo', kind: 'image' },
        { name: 'place', label: 'Photo caption', kind: 'text' },
      ],
    },
  },
  {
    key: 'homeExperiences',
    name: 'Home: Signature experiences',
    path: '/',
    kind: 'list',
    description: 'The sliding photos with a short story each.',
    list: {
      item: 'experience',
      title: 'title',
      fields: [
        { name: 'kicker', label: 'Small heading', kind: 'text' },
        { name: 'title', label: 'Title', kind: 'text' },
        { name: 'text', label: 'Text', kind: 'long' },
        { name: 'image', label: 'Photo', kind: 'image' },
        link('“Discover More” link'),
      ],
    },
  },
  {
    key: 'aboutOfferings',
    name: 'About: What we do',
    path: '/about',
    kind: 'list',
    description: 'The six photo tiles under “One country, many journeys”.',
    list: {
      item: 'tile',
      fixed: true,
      title: 'title',
      fields: [
        { name: 'title', label: 'Title', kind: 'text' },
        { name: 'text', label: 'Text', kind: 'long' },
        { name: 'image', label: 'Photo', kind: 'image' },
        link('Link'),
      ],
    },
  },
  {
    key: 'aboutValues',
    name: 'About: What we never compromise on',
    path: '/about',
    kind: 'list',
    description: 'The numbered principles.',
    list: {
      item: 'principle',
      title: 'title',
      fields: [
        { name: 'title', label: 'Title', kind: 'text' },
        { name: 'text', label: 'Text', kind: 'long' },
      ],
    },
  },
  {
    key: 'aboutPlaces',
    name: 'About: Places band',
    path: '/about',
    kind: 'list',
    description: 'The scrolling band of place names.',
    list: { item: 'place', title: 'name', fields: [{ name: 'name', label: 'Place', kind: 'text' }] },
  },
  {
    key: 'contactFaq',
    name: 'Contact: Planning questions',
    path: '/contact',
    kind: 'list',
    description: 'The questions and answers on the Contact page.',
    list: {
      item: 'question',
      title: 'question',
      fields: [
        { name: 'question', label: 'Question', kind: 'text' },
        { name: 'answer', label: 'Answer', kind: 'long' },
        { name: 'linkLabel', label: 'Link text after the answer', kind: 'text', optional: true },
        {
          name: 'linkHref',
          label: 'Link address',
          kind: 'link',
          optional: true,
          hint: 'A page on this site such as /terms-and-conditions, or a full https:// address.',
        },
      ],
    },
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
