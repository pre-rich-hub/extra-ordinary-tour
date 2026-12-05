// Admin-editable site content: which page images can be replaced, the photo
// each one shows until it is, and the footer's built-in text and links.
//
// Shared by the public pages (to fall back to) and the admin (to preview the
// original and to know which footer values are still the default). Slot names
// must match imageSlots in backend/src/modules/site-settings.

const cdn = 'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/'

export const imageSlotDefaults = {
  'home.hero': `${cdn}blue-nile-falls.jpg`,
  'home.planJourney': `${cdn}lalibela-landscape.jpg`,
  'about.hero': `${cdn}v1792850077/erta-ale.png`,
  'about.cta': `${cdn}lalibela-landscape.jpg`,
  'tours.hero': `${cdn}v1793006889/lalibela-bete-giyorgis-trench.jpg`,
  'tours.cta': `${cdn}lalibela-landscape.jpg`,
  'destinations.hero': `${cdn}gondar-fasil.jpg`,
  'destinations.cta': `${cdn}simien-gelada.jpg`,
  'layover.hero': `${cdn}v1792854897/layove.jpg`,
  'layover.cta': `${cdn}lalibela-medhane-alem.jpg`,
  'travelGuide.hero': `${cdn}addis-skyline.jpg`,
  'travelGuide.cta': `${cdn}lalibela-landscape.jpg`,
  'aboutEthiopia.hero': `${cdn}lalibela-giyorgis.jpg`,
  'aboutEthiopia.cta': `${cdn}simien-landscape.jpg`,
  'blog.hero': `${cdn}coffee-ceremony.jpg`,
  'blog.cta': `${cdn}simien-trek.jpg`,
  'contact.hero': `${cdn}simien-trek.jpg`,
} as const

export type ImageSlot = keyof typeof imageSlotDefaults

/** A page photo and whether the admin replaced the original. */
export type PageImage = { src: string; custom: boolean }

/** How the admin groups the slots: one card per page, header then bottom band. */
export const imagePages: {
  page: string
  path: string
  slots: { slot: ImageSlot; label: string; hint: string }[]
}[] = [
  {
    page: 'Homepage',
    path: '/',
    slots: [
      {
        slot: 'home.hero',
        label: 'Header photo',
        hint: 'Full-screen photo at the top of the homepage.',
      },
      {
        slot: 'home.planJourney',
        label: '“Plan your journey” background',
        hint: 'Faint background behind the enquiry form near the bottom.',
      },
    ],
  },
  {
    page: 'About Us',
    path: '/about',
    slots: [
      { slot: 'about.hero', label: 'Header photo', hint: 'Full-screen photo at the top.' },
      { slot: 'about.cta', label: 'Bottom banner', hint: 'Photo in the banner just above the footer.' },
    ],
  },
  {
    page: 'Tours',
    path: '/tours',
    slots: [
      { slot: 'tours.hero', label: 'Header photo', hint: 'Photo at the top of the tours list.' },
      { slot: 'tours.cta', label: 'Bottom banner', hint: 'Photo in the banner just above the footer.' },
    ],
  },
  {
    page: 'Destinations',
    path: '/destinations',
    slots: [
      { slot: 'destinations.hero', label: 'Header photo', hint: 'Photo at the top of the destinations list.' },
      { slot: 'destinations.cta', label: 'Bottom banner', hint: 'Photo in the banner just above the footer.' },
    ],
  },
  {
    page: 'Layover Tours',
    path: '/layover',
    slots: [
      { slot: 'layover.hero', label: 'Header photo', hint: 'Photo at the top of the layover page.' },
      { slot: 'layover.cta', label: 'Bottom banner', hint: 'Photo in the banner just above the footer.' },
    ],
  },
  {
    page: 'Travel Guide',
    path: '/travel-guide',
    slots: [
      { slot: 'travelGuide.hero', label: 'Header photo', hint: 'Photo at the top of the travel guide.' },
      { slot: 'travelGuide.cta', label: 'Bottom banner', hint: 'Photo in the banner just above the footer.' },
    ],
  },
  {
    page: 'About Ethiopia',
    path: '/about-ethiopia',
    slots: [
      { slot: 'aboutEthiopia.hero', label: 'Header photo', hint: 'Photo at the top of the page.' },
      { slot: 'aboutEthiopia.cta', label: 'Bottom banner', hint: 'Photo in the banner just above the footer.' },
    ],
  },
  {
    page: 'Travel Journal',
    path: '/blog',
    slots: [
      { slot: 'blog.hero', label: 'Header photo', hint: 'Photo at the top of the journal list.' },
      { slot: 'blog.cta', label: 'Bottom banner', hint: 'Photo in the banner just above the footer.' },
    ],
  },
  {
    page: 'Contact',
    path: '/contact',
    slots: [{ slot: 'contact.hero', label: 'Header photo', hint: 'Photo at the top of the contact page.' }],
  },
]

export type FooterSettings = Partial<Record<FooterField, string>>

export const footerDefaults = {
  about:
    'A locally based tour operator in Lalibela, creating private and customized journeys across Ethiopia.',
  address: 'Workdingay Street, Meskel Kibra Kebele, Lalibela, Ethiopia',
  phone: '+251 912 039405',
  ukPhone: '+44 7468 377208',
  email: 'info@extraordinaryethiopiatours.com',
  instagram: 'https://instagram.com/extraordinaryethiopiatours',
  youtube: 'https://www.youtube.com/@extraordinaryethiopiatours',
  facebook: 'https://www.facebook.com/extraordinaryethiopiatours',
  // No profile yet; the icon stays in the footer without a destination.
  tiktok: '',
  tripadvisor:
    'https://www.tripadvisor.com/Attraction_Review-g480193-d19444662-Reviews-Extraordinary_Ethiopia_Tours-Lalibela_Amhara_Region.html',
  safariBookings: 'https://www.safaribookings.com/p6779',
  getYourGuide:
    'https://www.getyourguide.com/lalibela-l1095/from-addis-ababa-lalibela-rock-hewn-churches-2-day-tour-t526089/?preview=PJ2YBHHH18OZW8XWNLZELXSPQJM69I1O',
  newsletterTitle: 'Continue exploring Ethiopia',
  newsletterText:
    'Travel stories, festival dates and seasonal inspiration from our team in Lalibela. Just four newsletters a year. No spam, ever.',
} as const

export type FooterField = keyof typeof footerDefaults

/** The admin form, in the order the fields appear in the footer. */
export const footerFieldGroups: {
  title: string
  description: string
  fields: { field: FooterField; label: string; type: 'text' | 'textarea' | 'email' | 'tel' | 'url' }[]
}[] = [
  {
    title: 'About & contact',
    description: 'The short description and contact details under the logo.',
    fields: [
      { field: 'about', label: 'Short description', type: 'textarea' },
      { field: 'address', label: 'Address', type: 'text' },
      { field: 'phone', label: 'Phone (Ethiopia)', type: 'tel' },
      { field: 'ukPhone', label: 'Phone (UK)', type: 'tel' },
      { field: 'email', label: 'Email', type: 'email' },
    ],
  },
  {
    title: 'Social media links',
    description: 'Where the round icons under the contact details lead.',
    fields: [
      { field: 'instagram', label: 'Instagram', type: 'url' },
      { field: 'youtube', label: 'YouTube', type: 'url' },
      { field: 'facebook', label: 'Facebook', type: 'url' },
      { field: 'tiktok', label: 'TikTok', type: 'url' },
    ],
  },
  {
    title: 'Newsletter',
    description: 'The sign-up box beside the link columns.',
    fields: [
      { field: 'newsletterTitle', label: 'Heading', type: 'text' },
      { field: 'newsletterText', label: 'Text', type: 'textarea' },
    ],
  },
  {
    title: 'Review platforms',
    description: 'Where the “Trusted travel platforms” logos lead.',
    fields: [
      { field: 'tripadvisor', label: 'Tripadvisor', type: 'url' },
      { field: 'safariBookings', label: 'SafariBookings', type: 'url' },
      { field: 'getYourGuide', label: 'GetYourGuide', type: 'url' },
    ],
  },
]

export type SiteOptions = { homeHeroVideo?: boolean }

export type SiteSettings = {
  images: Partial<Record<ImageSlot, string>>
  footer: FooterSettings
  options: SiteOptions
  /** Page text the admin changed, by field key; see page-text.ts. */
  text: Partial<Record<string, string>>
}

export const emptySiteSettings: SiteSettings = { images: {}, footer: {}, options: {}, text: {} }
