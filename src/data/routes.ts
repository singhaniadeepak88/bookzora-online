export type RegionKey = 'QA' | 'AE' | 'IN' | 'GLOBAL';

export interface RouteItem {
  id: string;
  fromCity: string;
  fromCode: string;
  fromCountry: string;
  fromAirport: string;
  toCity: string;
  toCode: string;
  toCountry: string;
  toAirport: string;
  title: string;
  image?: string;
  artwork?: 'bangkok' | 'mumbai' | 'doha' | 'singapore' | 'goa';
  imageAlt: string;
}

export interface RegionConfig {
  key: RegionKey;
  label: string;
  detectedCity: string | null;
  countryCode: string;
  defaultCurrency: CurrencyCode;
  routes: RouteItem[];
}

export type CurrencyCode =
  | 'QAR'
  | 'INR'
  | 'USD'
  | 'AED'
  | 'SAR'
  | 'KWD'
  | 'PKR'
  | 'BDT'
  | 'NPR'
  | 'LKR';

export interface CurrencyOption {
  code: CurrencyCode;
  name: string;
  symbol: string;
}

export const CURRENCIES: CurrencyOption[] = [
  { code: 'QAR', name: 'Qatari Riyal', symbol: 'QR' },
  { code: 'INR', name: 'Indian Rupee', symbol: '₹' },
  { code: 'USD', name: 'US Dollar', symbol: '$' },
  { code: 'AED', name: 'UAE Dirham', symbol: 'AED' },
  { code: 'SAR', name: 'Saudi Riyal', symbol: 'SAR' },
  { code: 'KWD', name: 'Kuwaiti Dinar', symbol: 'KD' },
  { code: 'PKR', name: 'Pakistani Rupee', symbol: 'Rs' },
  { code: 'BDT', name: 'Bangladeshi Taka', symbol: '৳' },
  { code: 'NPR', name: 'Nepalese Rupee', symbol: 'Rs' },
  { code: 'LKR', name: 'Sri Lankan Rupee', symbol: 'Rs' },
];

export const HERO_IMAGE = '/src/assets/images/hero_airplane_wing_1798528840955.jpg';

const DEST_IMAGES = {
  delhi: '/src/assets/images/dest_delhi_1798528839684.jpg',
  dubai: '/src/assets/images/dest_dubai_1798528840191.jpg',
  london: '/src/assets/images/dest_london_1798528840920.jpg',
  toronto: '/src/assets/images/dest_toronto_1798528841908.jpg',
  newYork: '/src/assets/images/dest_new_york_1798528842658.jpg',
};

const AIRPORTS = {
  DOH: { city: 'Doha', code: 'DOH', country: 'Qatar', airport: 'Hamad International Airport' },
  DEL: { city: 'Delhi', code: 'DEL', country: 'India', airport: 'Indira Gandhi International Airport' },
  DXB: { city: 'Dubai', code: 'DXB', country: 'UAE', airport: 'Dubai International Airport' },
  BOM: { city: 'Mumbai', code: 'BOM', country: 'India', airport: 'Chhatrapati Shivaji Maharaj International' },
  GOI: { city: 'Goa', code: 'GOI', country: 'India', airport: 'Goa Dabolim Airport' },
  LHR: { city: 'London', code: 'LHR', country: 'United Kingdom', airport: 'Heathrow Airport' },
  YYZ: { city: 'Toronto', code: 'YYZ', country: 'Canada', airport: 'Toronto Pearson International Airport' },
  JFK: { city: 'New York', code: 'JFK', country: 'United States', airport: 'John F. Kennedy International Airport' },
  BKK: { city: 'Bangkok', code: 'BKK', country: 'Thailand', airport: 'Suvarnabhumi Airport' },
  SIN: { city: 'Singapore', code: 'SIN', country: 'Singapore', airport: 'Singapore Changi Airport' },
};

function makeRoute(
  id: string,
  from: (typeof AIRPORTS)[keyof typeof AIRPORTS],
  to: (typeof AIRPORTS)[keyof typeof AIRPORTS],
  media: { image?: string; artwork?: RouteItem['artwork']; imageAlt: string }
): RouteItem {
  return {
    id,
    fromCity: from.city,
    fromCode: from.code,
    fromCountry: from.country,
    fromAirport: from.airport,
    toCity: to.city,
    toCode: to.code,
    toCountry: to.country,
    toAirport: to.airport,
    title: `${from.city} to ${to.city}`,
    image: media.image,
    artwork: media.artwork,
    imageAlt: media.imageAlt,
  };
}

export const routesByRegion: Record<RegionKey, RegionConfig> = {
  QA: {
    key: 'QA',
    label: 'Qatar (DOH)',
    detectedCity: 'Doha',
    countryCode: 'QA',
    defaultCurrency: 'QAR',
    routes: [
      makeRoute('doh-del', AIRPORTS.DOH, AIRPORTS.DEL, {
        image: DEST_IMAGES.delhi,
        imageAlt: 'India Gate in New Delhi at sunset',
      }),
      makeRoute('doh-dxb', AIRPORTS.DOH, AIRPORTS.DXB, {
        image: DEST_IMAGES.dubai,
        imageAlt: 'Dubai skyline featuring Burj Khalifa at blue hour',
      }),
      makeRoute('doh-lhr', AIRPORTS.DOH, AIRPORTS.LHR, {
        image: DEST_IMAGES.london,
        imageAlt: 'Tower Bridge in London illuminated at twilight',
      }),
      makeRoute('doh-yyz', AIRPORTS.DOH, AIRPORTS.YYZ, {
        image: DEST_IMAGES.toronto,
        imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
      }),
      makeRoute('doh-jfk', AIRPORTS.DOH, AIRPORTS.JFK, {
        image: DEST_IMAGES.newYork,
        imageAlt: 'Manhattan skyline with Empire State Building at dusk',
      }),
      makeRoute('doh-bkk', AIRPORTS.DOH, AIRPORTS.BKK, {
        artwork: 'bangkok',
        imageAlt: 'Bangkok twilight skyline illustration with temple spires',
      }),
    ],
  },
  AE: {
    key: 'AE',
    label: 'UAE (DXB)',
    detectedCity: 'Dubai',
    countryCode: 'AE',
    defaultCurrency: 'AED',
    routes: [
      makeRoute('dxb-bom', AIRPORTS.DXB, AIRPORTS.BOM, {
        artwork: 'mumbai',
        imageAlt: 'Mumbai coastline and skyline illustration at sunset',
      }),
      makeRoute('dxb-lhr', AIRPORTS.DXB, AIRPORTS.LHR, {
        image: DEST_IMAGES.london,
        imageAlt: 'Tower Bridge in London illuminated at twilight',
      }),
      makeRoute('dxb-del', AIRPORTS.DXB, AIRPORTS.DEL, {
        image: DEST_IMAGES.delhi,
        imageAlt: 'India Gate in New Delhi at sunset',
      }),
      makeRoute('dxb-bkk', AIRPORTS.DXB, AIRPORTS.BKK, {
        artwork: 'bangkok',
        imageAlt: 'Bangkok twilight skyline illustration with temple spires',
      }),
      makeRoute('dxb-yyz', AIRPORTS.DXB, AIRPORTS.YYZ, {
        image: DEST_IMAGES.toronto,
        imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
      }),
      makeRoute('dxb-jfk', AIRPORTS.DXB, AIRPORTS.JFK, {
        image: DEST_IMAGES.newYork,
        imageAlt: 'Manhattan skyline with Empire State Building at dusk',
      }),
    ],
  },
  IN: {
    key: 'IN',
    label: 'India (DEL)',
    detectedCity: 'Delhi',
    countryCode: 'IN',
    defaultCurrency: 'INR',
    routes: [
      makeRoute('del-bom', AIRPORTS.DEL, AIRPORTS.BOM, {
        artwork: 'mumbai',
        imageAlt: 'Mumbai coastline and skyline illustration at sunset',
      }),
      makeRoute('del-dxb', AIRPORTS.DEL, AIRPORTS.DXB, {
        image: DEST_IMAGES.dubai,
        imageAlt: 'Dubai skyline featuring Burj Khalifa at blue hour',
      }),
      makeRoute('del-goi', AIRPORTS.DEL, AIRPORTS.GOI, {
        artwork: 'goa',
        imageAlt: 'Goa coastline palm trees at sunset illustration',
      }),
      makeRoute('del-bkk', AIRPORTS.DEL, AIRPORTS.BKK, {
        artwork: 'bangkok',
        imageAlt: 'Bangkok twilight skyline illustration with temple spires',
      }),
      makeRoute('del-lhr', AIRPORTS.DEL, AIRPORTS.LHR, {
        image: DEST_IMAGES.london,
        imageAlt: 'Tower Bridge in London illuminated at twilight',
      }),
      makeRoute('del-doh', AIRPORTS.DEL, AIRPORTS.DOH, {
        artwork: 'doha',
        imageAlt: 'Doha West Bay skyline illustration at dusk',
      }),
    ],
  },
  GLOBAL: {
    key: 'GLOBAL',
    label: 'Global',
    detectedCity: null,
    countryCode: 'GLOBAL',
    defaultCurrency: 'USD',
    routes: [
      makeRoute('gl-doh-del', AIRPORTS.DOH, AIRPORTS.DEL, {
        image: DEST_IMAGES.delhi,
        imageAlt: 'India Gate in New Delhi at sunset',
      }),
      makeRoute('gl-dxb-lhr', AIRPORTS.DXB, AIRPORTS.LHR, {
        image: DEST_IMAGES.london,
        imageAlt: 'Tower Bridge in London illuminated at twilight',
      }),
      makeRoute('gl-del-bom', AIRPORTS.DEL, AIRPORTS.BOM, {
        artwork: 'mumbai',
        imageAlt: 'Mumbai coastline and skyline illustration at sunset',
      }),
      makeRoute('gl-lhr-jfk', AIRPORTS.LHR, AIRPORTS.JFK, {
        image: DEST_IMAGES.newYork,
        imageAlt: 'Manhattan skyline with Empire State Building at dusk',
      }),
      makeRoute('gl-bkk-sin', AIRPORTS.BKK, AIRPORTS.SIN, {
        artwork: 'singapore',
        imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
      }),
      makeRoute('gl-dxb-yyz', AIRPORTS.DXB, AIRPORTS.YYZ, {
        image: DEST_IMAGES.toronto,
        imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
      }),
    ],
  },
};

export function detectRegionFromTimezone(): RegionKey {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Qatar') return 'QA';
    if (tz === 'Asia/Dubai') return 'AE';
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'IN';
  } catch {
    // ignore environments without Intl timezone support
  }
  return 'GLOBAL';
}
