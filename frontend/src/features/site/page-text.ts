// Page text the admin can change on the Site Content › Page text tab: the
// header and bottom banner of each page, and the opening sections of About.
//
// Each field's default is the website's own English text, translated as usual.
// When the admin changes a field, the new English text is shown in every
// language until it is translated, and the other fields keep their
// translations. Clearing a field brings the default back.

export type TextField = {
  key: string
  label: string
  default: string
  /** A multi-line box in the admin. */
  long?: boolean
  /** A link: a page on this site such as /tours, or a full https:// address. */
  link?: boolean
}

export type TextGroup = { title: string; hint: string; fields: TextField[] }
export type TextPage = { page: string; path: string; groups: TextGroup[] }

type Button = { label: string; href: string }

function header(
  page: string,
  text: { eyebrow: string; title: string; lede?: string },
): TextGroup {
  const fields: TextField[] = [
    { key: `${page}.hero.eyebrow`, label: 'Small heading', default: text.eyebrow },
    { key: `${page}.hero.title`, label: 'Title', default: text.title },
  ]
  if (text.lede) {
    fields.push({ key: `${page}.hero.lede`, label: 'Introduction', default: text.lede, long: true })
  }
  return { title: 'Header', hint: 'The large photo area at the top of the page.', fields }
}

function banner(
  page: string,
  text: { eyebrow?: string; title: string; text: string; primary?: Button; secondary?: Button },
): TextGroup {
  const fields: TextField[] = []
  if (text.eyebrow) {
    fields.push({ key: `${page}.cta.eyebrow`, label: 'Small heading', default: text.eyebrow })
  }
  fields.push(
    { key: `${page}.cta.title`, label: 'Title', default: text.title },
    { key: `${page}.cta.text`, label: 'Text', default: text.text, long: true },
  )
  for (const [name, button] of [
    ['primary', text.primary],
    ['secondary', text.secondary],
  ] as const) {
    if (!button) continue
    const which = name === 'primary' ? 'First button' : text.primary ? 'Second button' : 'Button'
    fields.push(
      { key: `${page}.cta.${name}Label`, label: `${which} text`, default: button.label },
      { key: `${page}.cta.${name}Href`, label: `${which} link`, default: button.href, link: true },
    )
  }
  return { title: 'Bottom banner', hint: 'The banner with a photo just above the footer.', fields }
}

const slogan = 'Discover Ethiopia. Experience the Extraordinary.'

export const textPages: TextPage[] = [
  {
    page: 'About Us',
    path: '/about',
    groups: [
      {
        title: 'Header',
        hint: 'The full-screen photo area at the top of the page.',
        fields: [
          { key: 'about.hero.eyebrow', label: 'Small heading', default: 'About Extraordinary Ethiopia Tours' },
          { key: 'about.hero.title', label: 'Title (first part)', default: 'Discover Ethiopia.' },
          {
            key: 'about.hero.titleAccent',
            label: 'Title (gold italic part)',
            default: 'Experience the Extraordinary.',
          },
          {
            key: 'about.hero.lede',
            label: 'Introduction',
            long: true,
            default:
              'A locally owned tour operator based in Lalibela, creating private and group journeys through Ethiopia’s remarkable history, diverse cultures and breathtaking landscapes. Discover the Land of Origins through meaningful experiences and the knowledge of those who call it home.',
          },
        ],
      },
      {
        title: 'Who we are',
        hint: 'The first section under the header.',
        fields: [
          { key: 'about.intro.eyebrow', label: 'Small heading', default: 'Who we are' },
          { key: 'about.intro.title', label: 'Title (first part)', default: 'Travel is more than sightseeing.' },
          {
            key: 'about.intro.titleAccent',
            label: 'Title (green italic part)',
            default: 'It is a connection to a place and its people.',
          },
          {
            key: 'about.intro.paragraph1',
            label: 'First paragraph',
            long: true,
            default:
              "Extraordinary Ethiopia Tours is a locally owned tour operator based in Lalibela, specializing in journeys across Ethiopia. We bring the country's ancient history, diverse cultures and remarkable landscapes to life through thoughtful planning, first-hand local knowledge and personal service.",
          },
          {
            key: 'about.intro.paragraph2',
            label: 'Second paragraph',
            long: true,
            default:
              'We organize tailor-made private tours and carefully coordinated group journeys for solo travellers, couples, families and friends. Whether you are visiting Ethiopia for the first time or returning to discover more, we shape each itinerary around your interests, travel style and budget. You can also combine destinations and experiences to create a single journey that reflects your own vision of Ethiopia.',
          },
          { key: 'about.intro.quote', label: 'Quote under the text', default: slogan },
        ],
      },
      {
        title: 'Meet our founder',
        hint: 'The dark section with the founder’s photo.',
        fields: [
          { key: 'about.founder.eyebrow', label: 'Small heading', default: 'Meet our founder' },
          {
            key: 'about.founder.title',
            label: 'Title',
            default: 'Every journey is created with passion, knowledge and a deep connection to Ethiopia.',
          },
          {
            key: 'about.founder.paragraph1',
            label: 'First paragraph',
            long: true,
            default:
              'Maereg Tefere was born in the historic town of Lalibela and began his career as a local guide at its world-famous rock-hewn churches. With a professional tourism qualification, an official guiding licence and more than ten years in Ethiopian tourism, he has since led cultural tours, trekking adventures and community-based journeys across the country.',
          },
          {
            key: 'about.founder.paragraph2',
            label: 'Second paragraph',
            long: true,
            default:
              'He still accompanies many groups personally, making sure every guest is comfortable, safe and well looked after, an attention to detail that has earned excellent feedback from travellers around the world.',
          },
          { key: 'about.founder.credential1', label: 'Badge 1', default: 'Born in Lalibela' },
          { key: 'about.founder.credential2', label: 'Badge 2', default: 'Licensed tour guide' },
          { key: 'about.founder.credential3', label: 'Badge 3', default: 'Professional tourism qualification' },
          { key: 'about.founder.credential4', label: 'Badge 4', default: 'Personally leads many groups' },
          { key: 'about.founder.name', label: 'Name', default: 'Maereg Tefere' },
          { key: 'about.founder.role', label: 'Role', default: 'Founder & Tour Specialist' },
        ],
      },
      banner('about', {
        eyebrow: slogan,
        title: 'Start with a conversation',
        text: 'Tell us how much time you have and what draws you to Ethiopia. Our team in Lalibela will reply within a day with honest advice and a first outline of your journey.',
        primary: { label: 'Plan your journey', href: '/contact' },
        secondary: { label: 'Browse tours', href: '/tours' },
      }),
    ],
  },
  {
    page: 'Tours',
    path: '/tours',
    groups: [
      header('tours', {
        eyebrow: 'Tours & Journeys',
        title: 'Every way to experience Ethiopia',
        lede: 'From day trips out of Addis Ababa to three-week expeditions, choose a package as it stands or let us adapt it to your dates, interests and budget.',
      }),
      banner('tours', {
        title: 'Or create your own journey',
        text: 'Many of our guests combine several tours to experience more of Ethiopia in one trip. Tell us what interests you and our team will design a personalized itinerary around your travel dates, pace and preferences.',
        secondary: { label: 'See Destinations', href: '/destinations' },
      }),
    ],
  },
  {
    page: 'Destinations',
    path: '/destinations',
    groups: [
      header('destinations', {
        eyebrow: 'Where We Travel',
        title: 'Discover the Land of Origins',
        lede: 'From ancient rock-hewn churches and royal castles to Afro-alpine plateaus, volcanic landscapes, the rich cultural traditions of the Omo Valley and festivals rooted in centuries of history, Ethiopia offers extraordinary discoveries at every turn.',
      }),
      banner('destinations', {
        title: 'Not sure where to begin?',
        text: 'Send us a sentence about the trip you have in mind (the season, the pace, what draws you to Ethiopia) and our team will come back with two or three routes worth considering.',
        secondary: { label: 'Browse Tours', href: '/tours' },
      }),
    ],
  },
  {
    page: 'Layover Tours',
    path: '/layover',
    groups: [
      header('layover', {
        eyebrow: 'Addis Ababa Layover Tours',
        title: 'Six hours in Addis is more than a stopover',
        lede: "With Ethiopian Airlines connecting travellers across Africa and beyond, a long layover in Addis Ababa can become an opportunity to discover Ethiopia's capital. Enjoy a private city tour with airport pickup and drop-off, explore local landmarks, experience Ethiopian coffee culture and return to the airport with sufficient time for your onward flight.",
      }),
      banner('layover', {
        title: 'Long stopover? Discover Lalibela.',
        text: "With two nights in Ethiopia, you may have time to fly to Lalibela, explore its remarkable rock-hewn churches and experience the town's unique atmosphere before returning to Addis Ababa for your onward flight. We will help coordinate flights, accommodation and sightseeing around your schedule, subject to flight availability.",
        primary: { label: 'Plan a Stopover', href: '/contact' },
        secondary: { label: 'See Tours', href: '/tours' },
      }),
    ],
  },
  {
    page: 'Travel Guide',
    path: '/travel-guide',
    groups: [
      header('travelGuide', {
        eyebrow: 'Travel Guide',
        title: 'What you need to know before visiting Ethiopia',
        lede: 'Whether you are planning the historic north, the Danakil Depression or a festival journey, this guide covers the essentials: seasons, visas, money, health, local customs and public holidays.',
      }),
      banner('travelGuide', {
        title: 'Still have questions?',
        text: 'Our team in Lalibela answers every enquiry within 24 hours, and once you book we send a full pre-departure briefing for your route.',
        primary: { label: 'Ask our team', href: '/contact' },
        secondary: { label: 'Pre-departure information', href: '/blog/essential-travel-information' },
      }),
    ],
  },
  {
    page: 'About Ethiopia',
    path: '/about-ethiopia',
    groups: [
      header('aboutEthiopia', {
        eyebrow: 'About Ethiopia',
        title: 'Welcome to Ethiopia, the Land of Origins',
        lede: 'Discover ancient kingdoms and remarkable rock-hewn churches, mountain peaks rising above the clouds and volcanic deserts below sea level. Explore the traditions of Ethiopia’s many cultural communities and the birthplace of coffee. This is your introduction to the country, its people and the experiences that await you.',
      }),
      banner('aboutEthiopia', {
        title: 'Ready to see it for yourself?',
        text: 'Tell us what draws you to Ethiopia and how much time you have. Our team in Lalibela will design a private journey around your interests, pace and preferences.',
        primary: { label: 'Plan your journey', href: '/contact' },
        secondary: { label: 'Read the travel guide', href: '/travel-guide' },
      }),
    ],
  },
  {
    page: 'Travel Journal',
    path: '/blog',
    groups: [
      header('blog', {
        eyebrow: 'The Travel Journal',
        title: 'Ethiopia travel guides & stories',
        lede: 'Written by the people who run these journeys: when to come, what to pack, where to go and the festivals worth planning around.',
      }),
      banner('blog', {
        title: 'Read something that changed your mind?',
        text: 'Most of these articles started as an answer to a guest question. Ask us yours and it may well become the next one.',
        secondary: { label: 'Browse Tours', href: '/tours' },
      }),
    ],
  },
  {
    page: 'Contact',
    path: '/contact',
    groups: [
      header('contact', {
        eyebrow: 'Contact Us',
        title: 'Let’s begin your extraordinary journey',
        lede: 'Questions, or ready to plan your Ethiopian adventure? Write to our team in Lalibela and we will reply personally, usually the same day.',
      }),
    ],
  },
]

export const textFields: Record<string, TextField> = Object.fromEntries(
  textPages.flatMap((p) => p.groups.flatMap((g) => g.fields.map((f) => [f.key, f]))),
)

export type PageTextSettings = Partial<Record<string, string>>

type Translate = <T>(source: T) => T

/**
 * Text for the public pages: the admin's version of a field when there is one,
 * otherwise the default in the visitor's language. An unknown key is a typo
 * in the page code, so it fails loudly.
 */
export function createPageText(saved: PageTextSettings, copy: Translate) {
  return function text(key: string): string {
    const field = textFields[key]
    if (!field) throw new Error(`Unknown page text field: ${key}`)
    const custom = saved[key]?.trim()
    if (custom) return custom
    return field.link ? field.default : copy(field.default)
  }
}
