// Lists on the About page. Editable on the admin's Pages screen; these are
// the originals.

export type CompanyValue = { title: string; text: string }
export type TravelOffering = { title: string; text: string; image: string; href: string }
export type Place = { name: string }

/** "What we never compromise on". */
export const companyValues: CompanyValue[] = [
  {
    title: 'Journeys shaped around you',
    text: 'From our base in Lalibela, we plan each journey around your interests, dates and budget, whether you travel privately, in a small group, as a family or on your own.',
  },
  {
    title: 'Guides who know their country',
    text: 'Licensed local guides and experienced drivers who share Ethiopia’s history, cultures and hidden places with knowledge, care and genuine warmth.',
  },
  {
    title: 'Travel that gives back',
    text: 'We work with local guides, families and communities, travel respectfully and help protect the natural and cultural heritage we are proud to share.',
  },
  {
    title: 'Experiences beyond sightseeing',
    text: 'A coffee ceremony in a family home, a market day in the south, a feast day among the pilgrims of Lalibela: moments that connect you with everyday Ethiopian life.',
  },
  {
    title: 'Trust earned by our guests',
    text: 'Our guests’ reviews on Tripadvisor, SafariBookings and Google speak of flexibility, reliability and personal service, and we work to earn that trust on every trip.',
  },
]

/** "One country, many journeys": six tiles in a fixed mosaic. */
export const travelOfferings: TravelOffering[] = [
  {
    title: 'The Historic Route',
    text: 'Axum, Lalibela, Gondar, Lake Tana and the cliff churches of Tigray.',
    image: 'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/v1793096397/gondar-fasil-ghebbi-walls.jpg',
    href: '/tours/10-day-historic-route',
  },
  {
    title: 'Omo Valley Cultures',
    text: 'Markets, villages and ceremonies with the peoples of the south.',
    image: 'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/v1793014223/omo-village-women-group.jpg',
    href: '/tours/6-day-omo-valley-tribal-and-cultural',
  },
  {
    title: 'Danakil Depression',
    text: 'Erta Ale’s lava lake, Dallol and the salt caravans.',
    image: 'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/v1793096397/danakil-dallol-pools-visitors.jpg',
    href: '/tours/3-day-afar-danakil-from-addis',
  },
  {
    title: 'Trekking & Wildlife',
    text: 'The Simien and Bale Mountains, gelada, walia ibex and the Ethiopian wolf.',
    image: 'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/v1793096397/simien-escarpment-view.jpg',
    href: '/tours/5-day-simien-mountains-trek',
  },
  {
    title: 'Festivals & Coffee',
    text: 'Timkat, Genna and Meskel, and the coffee lands of the south.',
    image: 'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/v1793096397/lalibela-genna-crowd-panorama.jpg',
    href: '/tours/8-day-north-with-timkat-festival',
  },
  {
    title: 'Addis Ababa & Day Trips',
    text: 'City tours, layovers and excursions from the capital.',
    image: 'https://res.cloudinary.com/oyw9kdvp/image/upload/f_auto,q_auto,c_limit,w_1200/addis-trinity.jpg',
    href: '/tours/addis-ababa-full-day-city-tour',
  },
]

/** The scrolling band of place names. */
export const places: Place[] = [
  { name: 'Lalibela' },
  { name: 'Gondar' },
  { name: 'Axum' },
  { name: 'Simien Mountains' },
  { name: 'Lake Tana' },
  { name: 'Harar' },
  { name: 'Danakil Depression' },
  { name: 'Omo Valley' },
  { name: 'Bale Mountains' },
  { name: 'Gheralta' },
  { name: 'Addis Ababa' },
  { name: 'Konso' },
]
