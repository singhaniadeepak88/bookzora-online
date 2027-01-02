export interface GuideSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export interface TravelGuide {
  slug: string;
  category: string;
  title: string;
  excerpt: string;
  readTime: string;
  updatedDate: string;
  intro: string;
  sections: GuideSection[];
}

/**
 * Starter Travel Guides & Tips library.
 * To add a new article later, simply append another object to this array —
 * the homepage preview, /blog listing page, and article reader update automatically.
 */
export const TRAVEL_GUIDES: TravelGuide[] = [
  {
    slug: 'compare-flight-prices-like-a-pro',
    category: 'Fare Tips',
    title: 'How to Compare Flight Prices Like a Pro Before Booking',
    excerpt:
      'Learn how flexible dates, nearby airports, and total-price checks help you find genuinely cheaper flights without surprises at checkout.',
    readTime: '4 min read',
    updatedDate: 'January 1, 2027',
    intro:
      'Two tickets on the same flight can differ sharply in price depending on when you depart, which partner you choose, and what extras are included. Use this simple checklist before you book so you compare real value — not just the lowest headline fare.',
    sections: [
      {
        heading: '1. Check flexible departure dates first',
        paragraphs: [
          'Airfares often swing noticeably between mid-week departures and busy weekend flights. Shifting your trip by even one or two days can lower the total fare significantly.',
        ],
        bullets: [
          'Use the flexible date price calendar to spot lower-fare green days before locking in travel dates.',
          'Compare one-way combinations alongside round-trip tickets, especially on long-haul routes.',
          'Watch out for school breaks, major festivals, and holiday weekends where seats sell out earlier.',
        ],
      },
      {
        heading: '2. Compare nearby departure and arrival airports',
        paragraphs: [
          'Major metro areas often have more than one international airport. Searching neighboring hubs can uncover lower fares or shorter layovers.',
        ],
        bullets: [
          'In the UK, compare London Heathrow (LHR) alongside Gatwick (LGW) or Manchester (MAN) for South Asia routes.',
          'In the UAE, check Dubai (DXB) together with Sharjah (SHJ) and Abu Dhabi (AUH).',
          'Factor in ground transport time and cost before picking a secondary airport.',
        ],
      },
      {
        heading: '3. Always compare the final total price',
        paragraphs: [
          'A cheaper base ticket can cost more overall once you add checked baggage, seat selection, or payment fees on the booking site.',
        ],
        bullets: [
          'Check whether carry-on and checked luggage are included before comparing two partners side by side.',
          'Review layover length and overnight stops — saving a small amount is rarely worth an exhausting transit.',
          'Confirm the exact ticket currency and cancellation rules directly on the airline or travel partner website before paying.',
        ],
      },
    ],
  },
  {
    slug: 'carry-on-vs-checked-baggage-fees',
    category: 'Baggage Guide',
    title: 'Carry-On vs Checked Baggage: Avoiding Hidden Airline Fees',
    excerpt:
      'Understand basic economy restrictions, weight limits, and prepaid bag savings so you never overpay at the airport check-in counter.',
    readTime: '3 min read',
    updatedDate: 'January 1, 2027',
    intro:
      'Surprise baggage fees are one of the fastest ways a great flight deal turns expensive. Knowing the difference between personal items, cabin bags, and checked luggage helps you pick the right fare the first time.',
    sections: [
      {
        heading: '1. Know the three common bag categories',
        bullets: [
          'Personal item: A small backpack or handbag that fits under the seat in front of you — usually free on most airlines.',
          'Carry-on / cabin bag: A compact roller or duffel for the overhead bin. Some low-cost and basic fares restrict weight strictly (often 7 kg to 10 kg).',
          'Checked baggage: Larger suitcases placed in the cargo hold. International long-haul fares commonly include 23 kg to 30 kg, while budget fares may include none.',
        ],
      },
      {
        heading: '2. Why airport bag fees cost much more',
        paragraphs: [
          'Paying for an extra bag or overweight suitcase at the check-in desk is almost always more expensive than adding it online in advance.',
        ],
        bullets: [
          'Weigh your bags at home before leaving for the airport — even 2 kg over can trigger steep overweight charges.',
          'Compare a slightly higher "Standard" fare with baggage included against a "Light" fare plus paid bag add-ons.',
          'Keep liquids, electronics, power banks, and important documents in your cabin bag.',
        ],
      },
      {
        heading: '3. Check rules for every airline on your itinerary',
        paragraphs: [
          'If your trip involves two separate airlines or a low-cost connection, the strictest baggage limit applies to that segment.',
        ],
        bullets: [
          'Verify dimensions (height × width × depth) including wheels and handles.',
          'Review both outbound and return baggage rules — return segments can follow different fare classes.',
          'Screenshot your booking confirmation showing included baggage weight before arriving at the airport.',
        ],
      },
    ],
  },
  {
    slug: 'smart-layover-self-transfer-checklist',
    category: 'Smart Booking',
    title: 'Smart Layover Checklist: Self-Transfers & Connection Risks',
    excerpt:
      'Before booking a cheap connecting flight, learn the difference between protected single-ticket transfers and risky self-transfers.',
    readTime: '4 min read',
    updatedDate: 'January 1, 2027',
    intro:
      'Connecting flights are often much cheaper than nonstop options, especially between the West, Gulf hubs, and South Asia. A quick check of your transfer type and transit rules keeps your journey smooth and stress-free.',
    sections: [
      {
        heading: '1. Protected connection vs self-transfer',
        bullets: [
          'Single-ticket (protected) connection: Both flights are booked under one PNR. Your checked bags typically transfer automatically, and if the first flight is delayed, the airline usually rebooks you on the next available flight.',
          'Self-transfer (separate tickets): You may have to pass immigration, collect your bags, switch terminals, and check in again yourself. If the first flight runs late, the second airline is not required to rebook you for free.',
        ],
      },
      {
        heading: '2. Leave realistic buffer time between flights',
        paragraphs: [
          'Short 60–90 minute connections leave very little room for boarding delays, remote-stand buses, or security queues.',
        ],
        bullets: [
          'For international protected transfers, aim for at least 2 to 3 hours in large hub airports.',
          'For self-transfers or terminal changes, allow at least 4+ hours so you have breathing room for bags and immigration.',
          'Double-check whether your connection requires changing airports in the same city (for example, LHR to LGW or CDG to ORY).',
        ],
      },
      {
        heading: '3. Check transit visa requirements early',
        paragraphs: [
          'Transit visa rules depend on your passport, final destination, and whether you need to leave the airside transit zone to re-check luggage.',
        ],
        bullets: [
          'Always verify transit rules on official embassy or government websites before confirming a stopover through Europe, the UK, the USA, or Canada.',
          'For self-transfers requiring bag collection, you must legally be allowed to enter the layover country.',
          'Keep your onward ticket printout, travel insurance details, and airline app ready on your phone during transit.',
        ],
      },
    ],
  },
];

export function getTravelGuideBySlug(slug: string | null | undefined): TravelGuide | null {
  if (!slug) return null;
  return TRAVEL_GUIDES.find((g) => g.slug === slug.toLowerCase()) ?? null;
}

export function getBlogSlugFromPathname(pathname: string): {
  onBlog: boolean;
  slug: string | null;
} {
  const clean = pathname.replace(/\/+$/, '');
  if (clean === '/blog') {
    return { onBlog: true, slug: null };
  }
  const match = clean.match(/^\/blog\/([a-z0-9-]+)$/i);
  if (match) {
    return { onBlog: true, slug: match[1].toLowerCase() };
  }
  return { onBlog: false, slug: null };
}
