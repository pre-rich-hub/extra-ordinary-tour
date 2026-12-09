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

function seo(page: string, text: { title: string; description: string }): TextGroup {
  return {
    title: 'Search engines',
    hint: 'The title and summary Google and other search engines show for this page. Keep the title under 60 characters and the summary under 160.',
    fields: [
      { key: `${page}.seo.title`, label: 'Page title', default: text.title },
      { key: `${page}.seo.description`, label: 'Summary', default: text.description, long: true },
    ],
  }
}

/** The small figures in a page header, such as “UNESCO Sites · 12”. */
function stats(page: string, hint: string, items: [name: string, label: string, value: string][]): TextGroup {
  return {
    title: 'Header figures',
    hint,
    fields: items.flatMap(([name, label, value], i) => [
      { key: `${page}.stats.${name}Label`, label: `Figure ${i + 1} label`, default: label },
      { key: `${page}.stats.${name}Value`, label: `Figure ${i + 1} value`, default: value },
    ]),
  }
}

const slogan = 'Discover Ethiopia. Experience the Extraordinary.'

const homePage: TextPage = {
  page: 'Home',
  path: '/',
  groups: [
    {
      title: 'Header',
      hint: 'The full-screen video or photo at the top of the homepage.',
      fields: [
        { key: 'home.hero.title', label: 'Title (first part)', default: 'Discover Ethiopia.' },
        { key: 'home.hero.titleAccent', label: 'Title (gold italic part)', default: 'Experience the Extraordinary.' },
        { key: 'home.hero.subtitle', label: 'Subtitle', default: 'Private & Customized Tours in Ethiopia' },
        {
          key: 'home.hero.lede',
          label: 'Introduction',
          long: true,
          default:
            'Discover Ethiopia your way, from the ancient rock-hewn churches of Lalibela to the dramatic landscapes of the Danakil Depression. Every journey is tailored to your interests, pace, and preferences.',
        },
        { key: 'home.hero.button', label: 'Button text', default: 'Plan My Journey' },
      ],
    },
    {
      title: 'Why travel with us',
      hint: 'The section with the photo and the reasons to travel with you.',
      fields: [
        { key: 'home.why.eyebrow', label: 'Small heading', default: 'The Extraordinary Difference' },
        { key: 'home.why.title', label: 'Title', default: 'Why travel with us' },
        { key: 'home.why.experienceLabel', label: 'Experience figure label', default: 'Experience' },
        { key: 'home.why.experienceValue', label: 'Experience figure value', default: '10+ years' },
        { key: 'home.why.button', label: 'Button text', default: 'Plan your journey' },
        { key: 'home.why.quote', label: 'Line beside the button', default: slogan },
      ],
    },
    {
      title: 'Signature destinations',
      hint: 'The grid of six destinations.',
      fields: [
        { key: 'home.destinations.eyebrow', label: 'Small heading', default: 'Signature Destinations' },
        { key: 'home.destinations.title', label: 'Title', default: 'Top destinations loved by travellers' },
        {
          key: 'home.destinations.text',
          label: 'Text',
          long: true,
          default:
            "From rock-hewn churches and walled cities to volcanic lowlands and Afro-alpine plateaus, each region reveals a different chapter of Ethiopia's story.",
        },
        { key: 'home.destinations.button', label: 'Button text', default: 'Explore All Destinations' },
      ],
    },
    {
      title: 'Signature journeys',
      hint: 'The mosaic of six tours.',
      fields: [
        { key: 'home.journeys.eyebrow', label: 'Small heading', default: 'Signature Journeys' },
        { key: 'home.journeys.title', label: 'Title (first part)', default: 'Six ways to ' },
        { key: 'home.journeys.titleAccent', label: 'Title (gold italic part)', default: 'experience Ethiopia' },
        {
          key: 'home.journeys.text',
          label: 'Text',
          long: true,
          default:
            "From history and culture to mountain trekking, wildlife, festivals and coffee, discover Ethiopia through experiences that reflect the country's remarkable diversity. Our locally based team brings first-hand knowledge and personal attention to every journey.",
        },
        { key: 'home.journeys.link', label: 'Link text', default: 'Explore every journey' },
      ],
    },
    {
      title: 'Featured tours',
      hint: 'The list of tours with style filters.',
      fields: [
        { key: 'home.tours.eyebrow', label: 'Small heading', default: 'Featured Tours' },
        { key: 'home.tours.title', label: 'Title', default: 'Popular tours, shaped around you' },
        {
          key: 'home.tours.text',
          label: 'Text',
          long: true,
          default:
            'These tours are starting points, not fixed packages. Every journey can be tailored to your pace, interests and the experiences you want to discover along the way.',
        },
        { key: 'home.tours.link', label: 'Link text', default: 'View all tours' },
      ],
    },
    {
      title: 'Signature experiences',
      hint: 'The heading above the sliding experience photos.',
      fields: [
        { key: 'home.experiences.eyebrow', label: 'Small heading', default: 'Signature Experiences' },
        { key: 'home.experiences.title', label: 'Title (first part)', default: 'Moments ' },
        { key: 'home.experiences.titleAccent', label: 'Title (italic part)', default: 'that stay with you' },
        {
          key: 'home.experiences.text',
          label: 'Text',
          long: true,
          default:
            'From meaningful cultural encounters and ancient history to wildlife, mountain trekking and outdoor adventures, discover the experiences that make Ethiopia extraordinary. Combine your interests into a personalized journey, designed around the way you want to travel.',
        },
        { key: 'home.experiences.link', label: 'Link text', default: 'Explore Travel Styles' },
      ],
    },
    {
      title: 'Plan your journey',
      hint: 'The green section with the enquiry form at the bottom of the homepage.',
      fields: [
        { key: 'home.plan.eyebrow', label: 'Small heading', default: 'Plan your journey' },
        { key: 'home.plan.title', label: 'Title', default: 'Your Ethiopia, designed around you' },
        {
          key: 'home.plan.text',
          label: 'Text',
          long: true,
          default:
            'Every great journey starts with a conversation. Share your dates, interests and budget, and our team in Lalibela will reply within 24 hours with an itinerary made only for you. From the rock-hewn churches to the Simien peaks and the Danakil, every day is shaped around what matters to you.',
        },
        { key: 'home.plan.point1', label: 'Tick 1', default: 'A locally based team with licensed local guides' },
        { key: 'home.plan.point2', label: 'Tick 2', default: 'Private, group and solo journeys, all tailor-made' },
        { key: 'home.plan.point3', label: 'Tick 3', default: 'Here for you 24/7, before and during your trip' },
      ],
    },
    seo('home', {
      title: 'Extraordinary Ethiopia Tours — Private Tours & Journeys Across Ethiopia',
      description:
        'Private and customized tours of Ethiopia: the historic north, Omo Valley, Danakil Depression, Simien trekking, festivals and Addis Ababa layovers. Locally run from Lalibela.',
    }),
  ],
}

export const textPages: TextPage[] = [
  homePage,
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
        title: 'Header figures',
        hint: 'The four figures along the bottom of the header. The tour and place counts update by themselves.',
        fields: [
          { key: 'about.stats.yearsValue', label: 'Figure 1 value', default: '10+' },
          { key: 'about.stats.yearsLabel', label: 'Figure 1 label', default: 'Years guiding in Ethiopia' },
          { key: 'about.stats.toursLabel', label: 'Figure 2 label (number of tours)', default: 'Tours & journeys' },
          { key: 'about.stats.placesLabel', label: 'Figure 3 label (number of destinations)', default: 'Places, peoples & festivals' },
          { key: 'about.stats.supportValue', label: 'Figure 4 value', default: '24/7' },
          { key: 'about.stats.supportLabel', label: 'Figure 4 label', default: 'Support on every trip' },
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
      {
        title: 'What we do',
        hint: 'The heading above the six photo tiles. The tiles are edited on the Pages screen.',
        fields: [
          { key: 'about.offerings.eyebrow', label: 'Small heading', default: 'What we do' },
          { key: 'about.offerings.title', label: 'Title (first part)', default: 'One country, ' },
          { key: 'about.offerings.titleAccent', label: 'Title (green italic part)', default: 'many journeys' },
        ],
      },
      {
        title: 'What we never compromise on',
        hint: 'The heading beside the numbered principles. The principles are edited on the Pages screen.',
        fields: [
          { key: 'about.values.eyebrow', label: 'Small heading', default: 'Why travel with us' },
          { key: 'about.values.title', label: 'Title (first part)', default: 'What we ' },
          { key: 'about.values.titleAccent', label: 'Title (green italic part)', default: 'never compromise on' },
          {
            key: 'about.values.text',
            label: 'Text',
            long: true,
            default:
              'Five principles guide every itinerary we create, every guide we work with and every experience we share with you in Ethiopia.',
          },
        ],
      },
      banner('about', {
        eyebrow: slogan,
        title: 'Start with a conversation',
        text: 'Tell us how much time you have and what draws you to Ethiopia. Our team in Lalibela will reply within a day with honest advice and a first outline of your journey.',
        primary: { label: 'Plan your journey', href: '/contact' },
        secondary: { label: 'Browse tours', href: '/tours' },
      }),
      seo('about', {
        title: "About Us: A Local Ethiopia Tour Operator in Lalibela",
        description:
          "Extraordinary Ethiopia Tours is a locally based Ethiopia tour operator founded in Lalibela, offering private and group tours across the historic north, the Omo Valley, the Danakil, the Simien and Bale Mountains and beyond.",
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
      stats('tours', 'The figures under the introduction. The number of journeys updates by itself.', [
        ['length', 'Length', '1 to 25 Days'],
        ['groupSize', 'Group Size', 'Solo to Groups'],
        ['guiding', 'Guiding', 'Private & Group'],
      ]),
      banner('tours', {
        title: 'Or create your own journey',
        text: 'Many of our guests combine several tours to experience more of Ethiopia in one trip. Tell us what interests you and our team will design a personalized itinerary around your travel dates, pace and preferences.',
        secondary: { label: 'See Destinations', href: '/destinations' },
      }),
      seo('tours', {
        title: "Ethiopia Tour Packages & Private Journeys",
        description:
          "Ethiopia tour packages from Extraordinary Ethiopia Tours: historical and heritage tours, the Omo Valley, Danakil Depression, Simien and Bale trekking, wildlife safaris, birding, coffee, festivals and Addis Ababa day trips.",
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
      stats('destinations', 'The figures under the introduction. The number of destinations updates by itself.', [
        ['unesco', 'UNESCO Sites', '12'],
        ['altitude', 'Altitude Range', '-116 to 4,550 m'],
        ['months', 'Best Months', 'Sep to Jul'],
      ]),
      banner('destinations', {
        title: 'Not sure where to begin?',
        text: 'Send us a sentence about the trip you have in mind (the season, the pace, what draws you to Ethiopia) and our team will come back with two or three routes worth considering.',
        secondary: { label: 'Browse Tours', href: '/tours' },
      }),
      seo('destinations', {
        title: "Ethiopia Destinations: Lalibela, Simien, Danakil & Omo Valley",
        description:
          "Ethiopia destinations: Lalibela, Gondar, Axum, the Simien and Bale Mountains, the Danakil Depression, Harar, the Omo Valley and its peoples, Addis Ababa and the country’s great festivals.",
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
      stats('layover', 'The last figure under the introduction. The others come from the layover packages.', [
        ['airport', 'Airport', 'Bole (ADD)'],
      ]),
      banner('layover', {
        title: 'Long stopover? Discover Lalibela.',
        text: "With two nights in Ethiopia, you may have time to fly to Lalibela, explore its remarkable rock-hewn churches and experience the town's unique atmosphere before returning to Addis Ababa for your onward flight. We will help coordinate flights, accommodation and sightseeing around your schedule, subject to flight availability.",
        primary: { label: 'Plan a Stopover', href: '/contact' },
        secondary: { label: 'See Tours', href: '/tours' },
      }),
      seo('layover', {
        title: "Addis Ababa Layover Tours",
        description:
          "Private 6, 12, 24 and 48-hour layover tours from Bole International. Met at the gate, visa on arrival, back at check-in with time to spare.",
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
      seo('travelGuide', {
        title: "Ethiopia Travel Guide: Visas, Climate, Money and Tips",
        description:
          "Plan your trip to Ethiopia: when to go, what to pack, visas and the e-Visa, getting around, money, health, local etiquette, food and the public holiday calendar.",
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
      seo('aboutEthiopia', {
        title: "About Ethiopia: History, Culture, Geography and Traditions",
        description:
          "Discover Ethiopia, the Land of Origins: its 3,000-year history, landscapes from the Simien Mountains to the Danakil, more than 80 ethnic groups, ancient faiths, coffee culture and major travel destinations.",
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
      seo('blog', {
        title: "Ethiopia Travel Guides & Stories",
        description:
          "Ethiopia travel guides, destination articles and festival notes from Extraordinary Ethiopia Tours: when to go, what to pack and what to expect.",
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
      stats('contact', 'The four figures under the introduction.', [
        ['reply', 'Reply Time', 'Within 24 hrs'],
        ['base', 'Based In', 'Lalibela'],
        ['support', 'Support', '24/7'],
        ['tours', 'Tours', 'Private & Group'],
      ]),
      {
        title: 'Planning questions',
        hint: 'The heading above the questions. The questions are edited on the Pages screen.',
        fields: [
          { key: 'contact.faq.eyebrow', label: 'Small heading', default: 'Planning Questions' },
          { key: 'contact.faq.title', label: 'Title', default: 'What travellers ask before they write' },
        ],
      },
      seo('contact', {
        title: "Contact Us: Plan Your Ethiopia Tour",
        description:
          "Contact Extraordinary Ethiopia Tours in Lalibela to plan your private or group tour of Ethiopia. Call or WhatsApp +251 912 039405 or email info@extraordinaryethiopiatours.com. We are available 24/7.",
      }),
    ],
  },
]

export const textFields: Record<string, TextField> = Object.fromEntries(
  textPages.flatMap((p) => p.groups.flatMap((g) => g.fields.map((f) => [f.key, f]))),
)

export type PageTextSettings = Partial<Record<string, string>>

type Translate = <T>(source: T) => T

/** Letters and digits only, so punctuation, dashes and spacing do not count. */
function wording(value: string): string {
  return value.toLowerCase().replace(/[^\p{L}\p{N}]+/gu, '')
}

/**
 * Text for the public pages: the admin's version of a field when there is one,
 * otherwise the default in the visitor's language. An unknown key is a typo
 * in the page code, so it fails loudly.
 *
 * Admin text is written once, in English. When it only differs from the
 * default in punctuation or spacing (e.g. a dropped full stop), other
 * languages keep the default's translation while English shows the admin's
 * wording. Other admin text is translated too
 * when the catalogue has that exact phrase; otherwise it shows as written.
 */
export function createPageText(saved: PageTextSettings, copy: Translate) {
  return function text(key: string): string {
    const field = textFields[key]
    if (!field) throw new Error(`Unknown page text field: ${key}`)
    const custom = saved[key]?.trim()
    if (field.link) return custom || field.default
    if (!custom) return copy(field.default)
    if (wording(custom) === wording(field.default)) {
      // English (no translation) keeps the admin's exact wording.
      const translated = copy(field.default)
      return translated === field.default ? custom : translated
    }
    return copy(custom)
  }
}

/** Several fields under one prefix, e.g. textGroup(text, 'home.hero', ['title', 'lede']). */
export function textGroup<const N extends string>(
  text: (key: string) => string,
  prefix: string,
  names: readonly N[],
): Record<N, string> {
  return Object.fromEntries(names.map((name) => [name, text(`${prefix}.${name}`)])) as Record<N, string>
}
