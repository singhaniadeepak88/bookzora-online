import { RouteItem } from './routes';

export type SouthAsiaSlug = 'india' | 'pakistan' | 'bangladesh' | 'nepal';
export type CorridorSlug = SouthAsiaSlug | 'india-to-gulf' | 'india-to-west';
export type CorridorTabKey = 'west-to-south-asia' | 'india-to-gulf' | 'india-to-west';

export interface CorridorRoute {
  id: string;
  originRegion: string;
  label: string;
  route: RouteItem;
}

export interface CorridorCard {
  id: string;
  title: string;
  subtitle: string;
  guideSlug: CorridorSlug;
  routes: CorridorRoute[];
}

export interface CorridorGuide {
  slug: CorridorSlug;
  country: string;
  path: string;
  headline: string;
  cardTitle: string;
  cardSubtitle: string;
  metaTitle: string;
  metaDescription: string;
  hubs: string[];
  intro: string;
  tips: { title: string; body: string }[];
  featuredIds: string[];
  routes: CorridorRoute[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

const makeRoute = (
  id: string,
  fromCity: string,
  fromCode: string,
  fromCountry: string,
  fromAirport: string,
  toCity: string,
  toCode: string,
  toCountry: string,
  toAirport: string
): RouteItem => ({
  id,
  fromCity,
  fromCode,
  fromCountry,
  fromAirport,
  toCity,
  toCode,
  toCountry,
  toAirport,
  title: `${fromCity} to ${toCity}`,
  imageAlt: `Cheap flights from ${fromCity} to ${toCity}`,
});

export const SOUTH_ASIA_GUIDES: CorridorGuide[] = [
  {
    slug: 'india',
    country: 'India',
    path: '/flights/india',
    headline: 'Cheap Flights to India from the UK, USA, Canada & Europe',
    cardTitle: 'Flights to India',
    cardSubtitle: 'Delhi, Mumbai, Amritsar & Bengaluru',
    metaTitle: 'Cheap Flights to India – UK, USA & Canada | bookzora.online',
    metaDescription:
      'Compare cheap flights to India from London, New York, Toronto & Europe. Check fares to Delhi, Mumbai & Amritsar with zero hidden fees on bookzora.online.',
    hubs: ['Delhi (DEL)', 'Mumbai (BOM)', 'Amritsar (ATQ)', 'Bengaluru (BLR)'],
    intro:
      'Compare direct and one-stop fares from major Western airports to New Delhi, Mumbai, Amritsar, and Bengaluru across trusted airlines and travel partners with no hidden search fees.',
    tips: [
      {
        title: 'Compare nonstop and 1-stop hubs',
        body: 'Nonstop flights from London, New York, and Toronto save hours, while one-stop connections via Gulf or European hubs often offer lower fares and flexible baggage options.',
      },
      {
        title: 'Plan around peak travel seasons',
        body: 'Fares to India typically rise sharply during winter holidays, summer school breaks, and major festivals like Diwali. Use flexible date search to spot cheaper departure days.',
      },
      {
        title: 'Verify checked baggage allowance',
        body: 'Light economy fares can exclude checked bags. Always confirm baggage rules on the selected partner website before completing payment.',
      },
    ],
    featuredIds: ['lhr-del', 'jfk-del', 'yyz-del', 'cdg-bom'],
    routes: [
      {
        id: 'lhr-del',
        originRegion: 'UK',
        label: 'London to Delhi',
        route: makeRoute('sa-lhr-del', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport'),
      },
      {
        id: 'lhr-bom',
        originRegion: 'UK',
        label: 'London to Mumbai',
        route: makeRoute('sa-lhr-bom', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport'),
      },
      {
        id: 'bhx-atq',
        originRegion: 'UK',
        label: 'Birmingham to Amritsar',
        route: makeRoute('sa-bhx-atq', 'Birmingham', 'BHX', 'United Kingdom', 'Birmingham Airport', 'Amritsar', 'ATQ', 'India', 'Sri Guru Ram Dass Jee International Airport'),
      },
      {
        id: 'jfk-del',
        originRegion: 'USA',
        label: 'New York to Delhi',
        route: makeRoute('sa-jfk-del', 'New York', 'JFK', 'United States', 'John F. Kennedy International Airport', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport'),
      },
      {
        id: 'ord-del',
        originRegion: 'USA',
        label: 'Chicago to Delhi',
        route: makeRoute('sa-ord-del', 'Chicago', 'ORD', 'United States', "O'Hare International Airport", 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport'),
      },
      {
        id: 'sfo-blr',
        originRegion: 'USA',
        label: 'San Francisco to Bengaluru',
        route: makeRoute('sa-sfo-blr', 'San Francisco', 'SFO', 'United States', 'San Francisco International Airport', 'Bengaluru', 'BLR', 'India', 'Kempegowda International Airport'),
      },
      {
        id: 'yyz-del',
        originRegion: 'Canada',
        label: 'Toronto to Delhi',
        route: makeRoute('sa-yyz-del', 'Toronto', 'YYZ', 'Canada', 'Toronto Pearson International Airport', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport'),
      },
      {
        id: 'yvr-atq',
        originRegion: 'Canada',
        label: 'Vancouver to Amritsar',
        route: makeRoute('sa-yvr-atq', 'Vancouver', 'YVR', 'Canada', 'Vancouver International Airport', 'Amritsar', 'ATQ', 'India', 'Sri Guru Ram Dass Jee International Airport'),
      },
      {
        id: 'cdg-bom',
        originRegion: 'Europe',
        label: 'Paris to Mumbai',
        route: makeRoute('sa-cdg-bom', 'Paris', 'CDG', 'France', 'Charles de Gaulle Airport', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport'),
      },
      {
        id: 'fra-del',
        originRegion: 'Europe',
        label: 'Frankfurt to Delhi',
        route: makeRoute('sa-fra-del', 'Frankfurt', 'FRA', 'Germany', 'Frankfurt Airport', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport'),
      },
    ],
  },
  {
    slug: 'pakistan',
    country: 'Pakistan',
    path: '/flights/pakistan',
    headline: 'Cheap Flights to Pakistan from the UK, USA, Canada & Europe',
    cardTitle: 'Flights to Pakistan',
    cardSubtitle: 'Lahore, Islamabad & Karachi',
    metaTitle: 'Cheap Flights to Pakistan – UK, USA & Canada | bookzora.online',
    metaDescription:
      'Compare cheap flights to Pakistan from London, Manchester, New York, Toronto & Frankfurt. Find fares to Lahore, Islamabad & Karachi on bookzora.online.',
    hubs: ['Lahore (LHE)', 'Islamabad (ISB)', 'Karachi (KHI)'],
    intro:
      'Search and compare flights from the United Kingdom, United States, Canada, and Europe to Lahore, Islamabad, and Karachi with transparent partner options and no hidden search fees.',
    tips: [
      {
        title: 'Check nearby UK & US departure airports',
        body: 'Comparing flights from both London and Manchester — or New York and Chicago — often reveals lower round-trip totals for Lahore and Islamabad.',
      },
      {
        title: 'Review transit times carefully',
        body: 'Many flights to Pakistan connect once through the Middle East or Turkey. Check layover duration and airport transfer requirements before booking.',
      },
      {
        title: 'Compare baggage rules for family trips',
        body: 'For longer visits, fares that include two checked bags can cost less overall than basic economy tickets with paid luggage add-ons.',
      },
    ],
    featuredIds: ['lhr-lhe', 'man-isb', 'ord-lhe', 'yyz-isb'],
    routes: [
      {
        id: 'lhr-lhe',
        originRegion: 'UK',
        label: 'London to Lahore',
        route: makeRoute('sa-lhr-lhe', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport', 'Lahore', 'LHE', 'Pakistan', 'Allama Iqbal International Airport'),
      },
      {
        id: 'man-isb',
        originRegion: 'UK',
        label: 'Manchester to Islamabad',
        route: makeRoute('sa-man-isb', 'Manchester', 'MAN', 'United Kingdom', 'Manchester Airport', 'Islamabad', 'ISB', 'Pakistan', 'Islamabad International Airport'),
      },
      {
        id: 'lhr-khi',
        originRegion: 'UK',
        label: 'London to Karachi',
        route: makeRoute('sa-lhr-khi', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport', 'Karachi', 'KHI', 'Pakistan', 'Jinnah International Airport'),
      },
      {
        id: 'ord-lhe',
        originRegion: 'USA',
        label: 'Chicago to Lahore',
        route: makeRoute('sa-ord-lhe', 'Chicago', 'ORD', 'United States', "O'Hare International Airport", 'Lahore', 'LHE', 'Pakistan', 'Allama Iqbal International Airport'),
      },
      {
        id: 'jfk-isb',
        originRegion: 'USA',
        label: 'New York to Islamabad',
        route: makeRoute('sa-jfk-isb', 'New York', 'JFK', 'United States', 'John F. Kennedy International Airport', 'Islamabad', 'ISB', 'Pakistan', 'Islamabad International Airport'),
      },
      {
        id: 'iah-khi',
        originRegion: 'USA',
        label: 'Houston to Karachi',
        route: makeRoute('sa-iah-khi', 'Houston', 'IAH', 'United States', 'George Bush Intercontinental Airport', 'Karachi', 'KHI', 'Pakistan', 'Jinnah International Airport'),
      },
      {
        id: 'yyz-isb',
        originRegion: 'Canada',
        label: 'Toronto to Islamabad',
        route: makeRoute('sa-yyz-isb', 'Toronto', 'YYZ', 'Canada', 'Toronto Pearson International Airport', 'Islamabad', 'ISB', 'Pakistan', 'Islamabad International Airport'),
      },
      {
        id: 'yyz-lhe',
        originRegion: 'Canada',
        label: 'Toronto to Lahore',
        route: makeRoute('sa-yyz-lhe', 'Toronto', 'YYZ', 'Canada', 'Toronto Pearson International Airport', 'Lahore', 'LHE', 'Pakistan', 'Allama Iqbal International Airport'),
      },
      {
        id: 'fra-isb',
        originRegion: 'Europe',
        label: 'Frankfurt to Islamabad',
        route: makeRoute('sa-fra-isb', 'Frankfurt', 'FRA', 'Germany', 'Frankfurt Airport', 'Islamabad', 'ISB', 'Pakistan', 'Islamabad International Airport'),
      },
      {
        id: 'cdg-lhe',
        originRegion: 'Europe',
        label: 'Paris to Lahore',
        route: makeRoute('sa-cdg-lhe', 'Paris', 'CDG', 'France', 'Charles de Gaulle Airport', 'Lahore', 'LHE', 'Pakistan', 'Allama Iqbal International Airport'),
      },
    ],
  },
  {
    slug: 'bangladesh',
    country: 'Bangladesh',
    path: '/flights/bangladesh',
    headline: 'Cheap Flights to Bangladesh from the UK, USA, Canada & Europe',
    cardTitle: 'Flights to Bangladesh',
    cardSubtitle: 'Dhaka & Sylhet',
    metaTitle: 'Cheap Flights to Bangladesh – Dhaka & Sylhet | bookzora.online',
    metaDescription:
      'Compare cheap flights to Bangladesh from London, New York, Toronto & Milan. Check fares to Dhaka and Sylhet with zero hidden fees on bookzora.online.',
    hubs: ['Dhaka (DAC)', 'Sylhet (ZYL)'],
    intro:
      'Find and compare flights from the UK, USA, Canada, and Europe to Dhaka and Sylhet across international airlines and trusted booking partners.',
    tips: [
      {
        title: 'Compare Dhaka vs direct Sylhet options',
        body: 'London travelers can compare direct and 1-stop routes to Sylhet alongside Dhaka arrivals to find the best combination of price and travel time.',
      },
      {
        title: 'Check flexible departure days',
        body: 'Shifting your flight by 2–3 days using the date comparison view can lower fares significantly during busy family travel periods and Eid seasons.',
      },
      {
        title: 'Confirm transit visas on multi-stop tickets',
        body: 'Always review layover countries and baggage transfer rules when comparing lower-cost multi-stop itineraries from North America or Europe.',
      },
    ],
    featuredIds: ['lhr-dac', 'lhr-zyl', 'jfk-dac', 'yyz-dac'],
    routes: [
      {
        id: 'lhr-dac',
        originRegion: 'UK',
        label: 'London to Dhaka',
        route: makeRoute('sa-lhr-dac', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport', 'Dhaka', 'DAC', 'Bangladesh', 'Hazrat Shahjalal International Airport'),
      },
      {
        id: 'lhr-zyl',
        originRegion: 'UK',
        label: 'London to Sylhet',
        route: makeRoute('sa-lhr-zyl', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport', 'Sylhet', 'ZYL', 'Bangladesh', 'Osmani International Airport'),
      },
      {
        id: 'man-dac',
        originRegion: 'UK',
        label: 'Manchester to Dhaka',
        route: makeRoute('sa-man-dac', 'Manchester', 'MAN', 'United Kingdom', 'Manchester Airport', 'Dhaka', 'DAC', 'Bangladesh', 'Hazrat Shahjalal International Airport'),
      },
      {
        id: 'jfk-dac',
        originRegion: 'USA',
        label: 'New York to Dhaka',
        route: makeRoute('sa-jfk-dac', 'New York', 'JFK', 'United States', 'John F. Kennedy International Airport', 'Dhaka', 'DAC', 'Bangladesh', 'Hazrat Shahjalal International Airport'),
      },
      {
        id: 'iad-dac',
        originRegion: 'USA',
        label: 'Washington D.C. to Dhaka',
        route: makeRoute('sa-iad-dac', 'Washington', 'IAD', 'United States', 'Dulles International Airport', 'Dhaka', 'DAC', 'Bangladesh', 'Hazrat Shahjalal International Airport'),
      },
      {
        id: 'yyz-dac',
        originRegion: 'Canada',
        label: 'Toronto to Dhaka',
        route: makeRoute('sa-yyz-dac', 'Toronto', 'YYZ', 'Canada', 'Toronto Pearson International Airport', 'Dhaka', 'DAC', 'Bangladesh', 'Hazrat Shahjalal International Airport'),
      },
      {
        id: 'mxp-dac',
        originRegion: 'Europe',
        label: 'Milan to Dhaka',
        route: makeRoute('sa-mxp-dac', 'Milan', 'MXP', 'Italy', 'Milan Malpensa Airport', 'Dhaka', 'DAC', 'Bangladesh', 'Hazrat Shahjalal International Airport'),
      },
      {
        id: 'cdg-dac',
        originRegion: 'Europe',
        label: 'Paris to Dhaka',
        route: makeRoute('sa-cdg-dac', 'Paris', 'CDG', 'France', 'Charles de Gaulle Airport', 'Dhaka', 'DAC', 'Bangladesh', 'Hazrat Shahjalal International Airport'),
      },
    ],
  },
  {
    slug: 'nepal',
    country: 'Nepal',
    path: '/flights/nepal',
    headline: 'Cheap Flights to Nepal from the UK, USA, Canada & Europe',
    cardTitle: 'Flights to Nepal',
    cardSubtitle: 'Kathmandu (KTM)',
    metaTitle: 'Cheap Flights to Nepal – Kathmandu Deals | bookzora.online',
    metaDescription:
      'Compare cheap flights to Kathmandu, Nepal from London, New York, Toronto & Europe. Zero hidden search fees — book with trusted partners on bookzora.online.',
    hubs: ['Kathmandu (KTM)'],
    intro:
      'Compare international flights to Kathmandu from the UK, USA, Canada, and Europe — whether you are visiting family or planning a Himalayan trip.',
    tips: [
      {
        title: 'Book early for spring and autumn seasons',
        body: 'Trekking and festival seasons (March–May and October–November) see high demand into Kathmandu. Comparing prices early helps secure better itineraries.',
      },
      {
        title: 'Compare single-ticket Gulf connections',
        body: 'One-ticket itineraries through Doha, Dubai, Abu Dhabi, or Istanbul protect your connection if an inbound long-haul flight is delayed.',
      },
      {
        title: 'Check total trip duration and overnight stops',
        body: 'Lower-priced tickets can include long overnight layovers. Compare total travel time alongside fare before selecting your booking partner.',
      },
    ],
    featuredIds: ['lhr-ktm', 'jfk-ktm', 'yyz-ktm', 'cdg-ktm'],
    routes: [
      {
        id: 'lhr-ktm',
        originRegion: 'UK',
        label: 'London to Kathmandu',
        route: makeRoute('sa-lhr-ktm', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport', 'Kathmandu', 'KTM', 'Nepal', 'Tribhuvan International Airport'),
      },
      {
        id: 'jfk-ktm',
        originRegion: 'USA',
        label: 'New York to Kathmandu',
        route: makeRoute('sa-jfk-ktm', 'New York', 'JFK', 'United States', 'John F. Kennedy International Airport', 'Kathmandu', 'KTM', 'Nepal', 'Tribhuvan International Airport'),
      },
      {
        id: 'dfw-ktm',
        originRegion: 'USA',
        label: 'Dallas to Kathmandu',
        route: makeRoute('sa-dfw-ktm', 'Dallas', 'DFW', 'United States', 'Dallas/Fort Worth International Airport', 'Kathmandu', 'KTM', 'Nepal', 'Tribhuvan International Airport'),
      },
      {
        id: 'sfo-ktm',
        originRegion: 'USA',
        label: 'San Francisco to Kathmandu',
        route: makeRoute('sa-sfo-ktm', 'San Francisco', 'SFO', 'United States', 'San Francisco International Airport', 'Kathmandu', 'KTM', 'Nepal', 'Tribhuvan International Airport'),
      },
      {
        id: 'yyz-ktm',
        originRegion: 'Canada',
        label: 'Toronto to Kathmandu',
        route: makeRoute('sa-yyz-ktm', 'Toronto', 'YYZ', 'Canada', 'Toronto Pearson International Airport', 'Kathmandu', 'KTM', 'Nepal', 'Tribhuvan International Airport'),
      },
      {
        id: 'cdg-ktm',
        originRegion: 'Europe',
        label: 'Paris to Kathmandu',
        route: makeRoute('sa-cdg-ktm', 'Paris', 'CDG', 'France', 'Charles de Gaulle Airport', 'Kathmandu', 'KTM', 'Nepal', 'Tribhuvan International Airport'),
      },
      {
        id: 'fra-ktm',
        originRegion: 'Europe',
        label: 'Frankfurt to Kathmandu',
        route: makeRoute('sa-fra-ktm', 'Frankfurt', 'FRA', 'Germany', 'Frankfurt Airport', 'Kathmandu', 'KTM', 'Nepal', 'Tribhuvan International Airport'),
      },
    ],
  },
];

export const OUTBOUND_INDIA_GUIDES: CorridorGuide[] = [
  {
    slug: 'india-to-gulf',
    country: 'Gulf Destinations',
    path: '/flights/india-to-gulf',
    headline: 'Cheap Flights from India to Gulf Countries (UAE, Qatar, Saudi & More)',
    cardTitle: 'India to Gulf Flights',
    cardSubtitle: 'Dubai, Doha, Riyadh, Muscat & Kuwait',
    metaTitle: 'Cheap Flights from India to Dubai, Doha & Gulf | bookzora.online',
    metaDescription:
      'Compare cheap flights from Delhi, Mumbai, Kochi & Lucknow to Dubai, Abu Dhabi, Doha, Riyadh, Jeddah, Muscat & Kuwait with zero hidden fees on bookzora.online.',
    hubs: ['Dubai (DXB)', 'Abu Dhabi (AUH)', 'Doha (DOH)', 'Riyadh (RUH)', 'Jeddah (JED)', 'Muscat (MCT)', 'Kuwait (KWI)'],
    intro:
      'Compare daily direct and budget flights from major Indian cities to the UAE, Qatar, Saudi Arabia, Oman, and Kuwait across trusted airlines and travel partners.',
    tips: [
      {
        title: 'Check nearby Gulf airports',
        body: 'Comparing Dubai (DXB) alongside Sharjah (SHJ) or Abu Dhabi (AUH) often uncovers lower fares on busy work and family travel dates.',
      },
      {
        title: 'Review cabin and checked bag limits',
        body: 'Low-cost airlines on India–Gulf routes often price luggage separately. Always check the final total with baggage before paying on the partner site.',
      },
      {
        title: 'Compare flexible dates around weekends',
        body: 'Mid-week departures from Delhi, Mumbai, Kochi, and Lucknow are frequently cheaper than Thursday–Sunday return spikes.',
      },
    ],
    featuredIds: ['del-dxb', 'bom-doh', 'del-ruh', 'bom-mct'],
    routes: [
      {
        id: 'del-dxb',
        originRegion: 'UAE',
        label: 'Delhi to Dubai',
        route: makeRoute('gulf-del-dxb', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport', 'Dubai', 'DXB', 'United Arab Emirates', 'Dubai International Airport'),
      },
      {
        id: 'bom-dxb',
        originRegion: 'UAE',
        label: 'Mumbai to Dubai',
        route: makeRoute('gulf-bom-dxb', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport', 'Dubai', 'DXB', 'United Arab Emirates', 'Dubai International Airport'),
      },
      {
        id: 'cok-auh',
        originRegion: 'UAE',
        label: 'Kochi to Abu Dhabi',
        route: makeRoute('gulf-cok-auh', 'Kochi', 'COK', 'India', 'Cochin International Airport', 'Abu Dhabi', 'AUH', 'United Arab Emirates', 'Zayed International Airport'),
      },
      {
        id: 'ccj-shj',
        originRegion: 'UAE',
        label: 'Kozhikode to Sharjah',
        route: makeRoute('gulf-ccj-shj', 'Kozhikode', 'CCJ', 'India', 'Calicut International Airport', 'Sharjah', 'SHJ', 'United Arab Emirates', 'Sharjah International Airport'),
      },
      {
        id: 'del-doh',
        originRegion: 'Qatar',
        label: 'Delhi to Doha',
        route: makeRoute('gulf-del-doh', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport', 'Doha', 'DOH', 'Qatar', 'Hamad International Airport'),
      },
      {
        id: 'bom-doh',
        originRegion: 'Qatar',
        label: 'Mumbai to Doha',
        route: makeRoute('gulf-bom-doh', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport', 'Doha', 'DOH', 'Qatar', 'Hamad International Airport'),
      },
      {
        id: 'cok-doh',
        originRegion: 'Qatar',
        label: 'Kochi to Doha',
        route: makeRoute('gulf-cok-doh', 'Kochi', 'COK', 'India', 'Cochin International Airport', 'Doha', 'DOH', 'Qatar', 'Hamad International Airport'),
      },
      {
        id: 'del-ruh',
        originRegion: 'Saudi Arabia',
        label: 'Delhi to Riyadh',
        route: makeRoute('gulf-del-ruh', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport', 'Riyadh', 'RUH', 'Saudi Arabia', 'King Khalid International Airport'),
      },
      {
        id: 'bom-jed',
        originRegion: 'Saudi Arabia',
        label: 'Mumbai to Jeddah',
        route: makeRoute('gulf-bom-jed', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport', 'Jeddah', 'JED', 'Saudi Arabia', 'King Abdulaziz International Airport'),
      },
      {
        id: 'lko-dmm',
        originRegion: 'Saudi Arabia',
        label: 'Lucknow to Dammam',
        route: makeRoute('gulf-lko-dmm', 'Lucknow', 'LKO', 'India', 'Chaudhary Charan Singh International Airport', 'Dammam', 'DMM', 'Saudi Arabia', 'King Fahd International Airport'),
      },
      {
        id: 'bom-mct',
        originRegion: 'Oman & Kuwait',
        label: 'Mumbai to Muscat',
        route: makeRoute('gulf-bom-mct', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport', 'Muscat', 'MCT', 'Oman', 'Muscat International Airport'),
      },
      {
        id: 'cok-mct',
        originRegion: 'Oman & Kuwait',
        label: 'Kochi to Muscat',
        route: makeRoute('gulf-cok-mct', 'Kochi', 'COK', 'India', 'Cochin International Airport', 'Muscat', 'MCT', 'Oman', 'Muscat International Airport'),
      },
      {
        id: 'maa-kwi',
        originRegion: 'Oman & Kuwait',
        label: 'Chennai to Kuwait',
        route: makeRoute('gulf-maa-kwi', 'Chennai', 'MAA', 'India', 'Chennai International Airport', 'Kuwait', 'KWI', 'Kuwait', 'Kuwait International Airport'),
      },
    ],
  },
  {
    slug: 'india-to-west',
    country: 'Western Countries',
    path: '/flights/india-to-west',
    headline: 'Cheap Flights from India to the UK, USA, Canada & Europe',
    cardTitle: 'India to West Flights',
    cardSubtitle: 'London, New York, Toronto & Paris',
    metaTitle: 'Cheap Flights from India to UK, USA & Canada | bookzora.online',
    metaDescription:
      'Compare cheap flights from Delhi, Mumbai & Bengaluru to London, New York, Toronto, Paris & Frankfurt with zero hidden search fees on bookzora.online.',
    hubs: ['London (LHR)', 'New York (JFK)', 'Toronto (YYZ)', 'San Francisco (SFO)', 'Paris (CDG)', 'Frankfurt (FRA)'],
    intro:
      'Search and compare long-haul fares from India to the United Kingdom, United States, Canada, and Europe — ideal for students, families, and business travelers.',
    tips: [
      {
        title: 'Book early for university intake seasons',
        body: 'Flights from India to the UK, Canada, and the USA fill up fast in August–September and January. Comparing fares early helps avoid last-minute spikes.',
      },
      {
        title: 'Compare transit visa rules on 1-stop routes',
        body: 'Check whether your European, UK, or Gulf layover requires an airside transit visa based on your passport before confirming a multi-stop ticket.',
      },
      {
        title: 'Check student and checked baggage options',
        body: 'Long-haul fares vary widely in baggage allowance. Compare total price including bags on the selected airline or partner website.',
      },
    ],
    featuredIds: ['del-lhr', 'del-jfk', 'del-yyz', 'del-cdg'],
    routes: [
      {
        id: 'del-lhr',
        originRegion: 'United Kingdom',
        label: 'Delhi to London',
        route: makeRoute('west-del-lhr', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport'),
      },
      {
        id: 'bom-lhr',
        originRegion: 'United Kingdom',
        label: 'Mumbai to London',
        route: makeRoute('west-bom-lhr', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport', 'London', 'LHR', 'United Kingdom', 'Heathrow Airport'),
      },
      {
        id: 'atq-bhx',
        originRegion: 'United Kingdom',
        label: 'Amritsar to Birmingham',
        route: makeRoute('west-atq-bhx', 'Amritsar', 'ATQ', 'India', 'Sri Guru Ram Dass Jee International Airport', 'Birmingham', 'BHX', 'United Kingdom', 'Birmingham Airport'),
      },
      {
        id: 'del-jfk',
        originRegion: 'United States',
        label: 'Delhi to New York',
        route: makeRoute('west-del-jfk', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport', 'New York', 'JFK', 'United States', 'John F. Kennedy International Airport'),
      },
      {
        id: 'bom-ewr',
        originRegion: 'United States',
        label: 'Mumbai to Newark',
        route: makeRoute('west-bom-ewr', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport', 'Newark', 'EWR', 'United States', 'Newark Liberty International Airport'),
      },
      {
        id: 'blr-sfo',
        originRegion: 'United States',
        label: 'Bengaluru to San Francisco',
        route: makeRoute('west-blr-sfo', 'Bengaluru', 'BLR', 'India', 'Kempegowda International Airport', 'San Francisco', 'SFO', 'United States', 'San Francisco International Airport'),
      },
      {
        id: 'hyd-ord',
        originRegion: 'United States',
        label: 'Hyderabad to Chicago',
        route: makeRoute('west-hyd-ord', 'Hyderabad', 'HYD', 'India', 'Rajiv Gandhi International Airport', 'Chicago', 'ORD', 'United States', "O'Hare International Airport"),
      },
      {
        id: 'del-yyz',
        originRegion: 'Canada',
        label: 'Delhi to Toronto',
        route: makeRoute('west-del-yyz', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport', 'Toronto', 'YYZ', 'Canada', 'Toronto Pearson International Airport'),
      },
      {
        id: 'atq-yvr',
        originRegion: 'Canada',
        label: 'Amritsar to Vancouver',
        route: makeRoute('west-atq-yvr', 'Amritsar', 'ATQ', 'India', 'Sri Guru Ram Dass Jee International Airport', 'Vancouver', 'YVR', 'Canada', 'Vancouver International Airport'),
      },
      {
        id: 'del-cdg',
        originRegion: 'Europe',
        label: 'Delhi to Paris',
        route: makeRoute('west-del-cdg', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport', 'Paris', 'CDG', 'France', 'Charles de Gaulle Airport'),
      },
      {
        id: 'bom-fra',
        originRegion: 'Europe',
        label: 'Mumbai to Frankfurt',
        route: makeRoute('west-bom-fra', 'Mumbai', 'BOM', 'India', 'Chhatrapati Shivaji Maharaj International Airport', 'Frankfurt', 'FRA', 'Germany', 'Frankfurt Airport'),
      },
      {
        id: 'del-ams',
        originRegion: 'Europe',
        label: 'Delhi to Amsterdam',
        route: makeRoute('west-del-ams', 'Delhi', 'DEL', 'India', 'Indira Gandhi International Airport', 'Amsterdam', 'AMS', 'Netherlands', 'Amsterdam Airport Schiphol'),
      },
    ],
  },
];

export const ALL_CORRIDOR_GUIDES: CorridorGuide[] = [
  ...SOUTH_ASIA_GUIDES,
  ...OUTBOUND_INDIA_GUIDES,
];

const gulfGuide = OUTBOUND_INDIA_GUIDES[0];
const westGuide = OUTBOUND_INDIA_GUIDES[1];

export const CORRIDOR_TABS: Array<{
  key: CorridorTabKey;
  label: string;
  subtitle: string;
  cards: CorridorCard[];
}> = [
  {
    key: 'west-to-south-asia',
    label: 'West → South Asia',
    subtitle:
      'Compare airline fares from the UK, USA, Canada & Europe to India, Pakistan, Bangladesh & Nepal.',
    cards: SOUTH_ASIA_GUIDES.map((g) => ({
      id: g.slug,
      title: g.cardTitle,
      subtitle: g.cardSubtitle,
      guideSlug: g.slug,
      routes: g.routes.filter((r) => g.featuredIds.includes(r.id)),
    })),
  },
  {
    key: 'india-to-gulf',
    label: 'India → Gulf',
    subtitle:
      'Search daily flights from major Indian cities to the UAE, Qatar, Saudi Arabia, Oman & Kuwait.',
    cards: [
      {
        id: 'gulf-uae',
        title: 'Flights to UAE',
        subtitle: 'Dubai, Abu Dhabi & Sharjah',
        guideSlug: 'india-to-gulf',
        routes: gulfGuide.routes.filter((r) => r.originRegion === 'UAE'),
      },
      {
        id: 'gulf-qatar',
        title: 'Flights to Qatar',
        subtitle: 'Doha (DOH)',
        guideSlug: 'india-to-gulf',
        routes: gulfGuide.routes.filter((r) => r.originRegion === 'Qatar'),
      },
      {
        id: 'gulf-saudi',
        title: 'Flights to Saudi Arabia',
        subtitle: 'Riyadh, Jeddah & Dammam',
        guideSlug: 'india-to-gulf',
        routes: gulfGuide.routes.filter((r) => r.originRegion === 'Saudi Arabia'),
      },
      {
        id: 'gulf-oman-kuwait',
        title: 'Oman & Kuwait',
        subtitle: 'Muscat & Kuwait City',
        guideSlug: 'india-to-gulf',
        routes: gulfGuide.routes.filter((r) => r.originRegion === 'Oman & Kuwait'),
      },
    ],
  },
  {
    key: 'india-to-west',
    label: 'India → West',
    subtitle:
      'Compare long-haul fares from India to the UK, USA, Canada & Europe — ideal for families & students.',
    cards: [
      {
        id: 'west-uk',
        title: 'Flights to UK',
        subtitle: 'London & Birmingham',
        guideSlug: 'india-to-west',
        routes: westGuide.routes.filter((r) => r.originRegion === 'United Kingdom'),
      },
      {
        id: 'west-usa',
        title: 'Flights to USA',
        subtitle: 'New York, Chicago & SFO',
        guideSlug: 'india-to-west',
        routes: westGuide.routes.filter((r) => r.originRegion === 'United States'),
      },
      {
        id: 'west-canada',
        title: 'Flights to Canada',
        subtitle: 'Toronto & Vancouver',
        guideSlug: 'india-to-west',
        routes: westGuide.routes.filter((r) => r.originRegion === 'Canada'),
      },
      {
        id: 'west-europe',
        title: 'Flights to Europe',
        subtitle: 'Paris, Frankfurt & Amsterdam',
        guideSlug: 'india-to-west',
        routes: westGuide.routes.filter((r) => r.originRegion === 'Europe'),
      },
    ],
  },
];

export const SOUTH_ASIA_FAQS: FaqItem[] = [
  {
    question: 'Is bookzora.online free to use?',
    answer:
      'Yes. Searching and comparing flights on bookzora.online is completely free with no hidden search fees.',
  },
  {
    question: 'How can I find cheap flights between India, the Gulf, and Western countries?',
    answer:
      'Pick a route corridor tab above or enter your departure and destination airports in the search box to compare airlines and flexible departure dates across trusted travel partners.',
  },
  {
    question: 'Are baggage fees included in compared flight prices?',
    answer:
      'Baggage rules depend on the airline and fare type. Always review the checked bag allowance and final ticket total on the partner website before completing your booking.',
  },
  {
    question: 'Where do I complete my flight booking?',
    answer:
      'After you compare options on bookzora.online, final booking and payment take place directly on the selected airline or travel partner website.',
  },
];

export function getSouthAsiaGuide(slug: string | null | undefined): CorridorGuide | null {
  if (!slug) return null;
  return ALL_CORRIDOR_GUIDES.find((g) => g.slug === slug.toLowerCase()) ?? null;
}

export function getSouthAsiaSlugFromPathname(pathname: string): CorridorSlug | null {
  const clean = pathname.replace(/\/+$/, '');
  const match = clean.match(
    /^\/flights\/(india|pakistan|bangladesh|nepal|india-to-gulf|india-to-west)$/i
  );
  if (!match) return null;
  return match[1].toLowerCase() as CorridorSlug;
}
