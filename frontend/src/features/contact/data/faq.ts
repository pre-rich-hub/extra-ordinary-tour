// The Contact page's planning questions. Editable on the admin's Pages screen;
// this is the original list. Answers restate what the site, tour catalogue
// and terms already publish.
export type FaqItem = {
  question: string
  answer: string
  /** An optional link shown after the answer. */
  linkLabel?: string
  linkHref?: string
}

export const faqItems: FaqItem[] = [
  {
    question: 'Do you run private tours or group tours?',
    answer:
      'Both. We specialize in custom-designed private tours and carefully organized group tours for solo travellers, couples, families and friends.',
  },
  {
    question: 'Can I change an itinerary?',
    answer:
      'Yes. Every tour on this site is a starting point. Tell us how long you have and what you want to see, and our team will plan the route, including the flights, the guides and the timing.',
  },
  {
    question: 'How quickly will you reply?',
    answer:
      'Within 24 hours, and usually the same day. We confirm availability and send an itinerary and a clear quote for your dates and group.',
  },
  {
    question: 'How do I book and pay?',
    answer:
      'A 30% deposit of the total tour price secures your booking. The remaining 70% is due at least 30 days before arrival; if you book less than 30 days ahead, full payment may be required at booking.',
    linkLabel: 'Read the booking terms',
    linkHref: '/terms-and-conditions',
  },
  {
    question: 'What is included in a tour?',
    answer:
      'Every tour includes a guide, and each tour page lists exactly what its price covers. On most tours, international flights, the Ethiopian visa and travel insurance are not included.',
  },
  {
    question: 'Do I need a visa for Ethiopia?',
    answer:
      'That depends on your passport. When you enquire, we confirm the visa position for your nationality. Ethiopia’s official e-Visa service is',
    linkLabel: 'evisa.gov.et',
    linkHref: 'https://www.evisa.gov.et',
  },
  {
    question: 'Where are you based, and can we reach you during the trip?',
    answer:
      'Our team is based in Lalibela and supports you 24 hours a day, before and during your trip.',
  },
]
