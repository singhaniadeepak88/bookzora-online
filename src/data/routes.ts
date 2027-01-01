export type RegionKey = 'QA' | 'AE' | 'IN' | 'UK' | 'US' | 'EU' | 'GLOBAL';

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
  artwork?: 'bangkok' | 'mumbai' | 'doha' | 'singapore' | 'goa' | 'paris' | 'europe' | 'istanbul';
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
  | 'GBP'
  | 'EUR'
  | 'CHF'
  | 'NOK'
  | 'SEK'
  | 'DKK'
  | 'ISK'
  | 'PLN'
  | 'CZK'
  | 'HUF'
  | 'RON'
  | 'BGN'
  | 'TRY'
  | 'ALL'
  | 'BAM'
  | 'BYN'
  | 'MDL'
  | 'MKD'
  | 'RSD'
  | 'UAH'
  | 'GEL'
  | 'AMD'
  | 'AZN'
  | 'RUB'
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
  { code: 'GBP', name: 'British Pound', symbol: '£' },
  { code: 'EUR', name: 'Euro', symbol: '€' },
  { code: 'CHF', name: 'Swiss Franc', symbol: 'Fr' },
  { code: 'NOK', name: 'Norwegian Krone', symbol: 'kr' },
  { code: 'SEK', name: 'Swedish Krona', symbol: 'kr' },
  { code: 'DKK', name: 'Danish Krone', symbol: 'kr' },
  { code: 'ISK', name: 'Icelandic Króna', symbol: 'kr' },
  { code: 'PLN', name: 'Polish Zloty', symbol: 'zł' },
  { code: 'CZK', name: 'Czech Koruna', symbol: 'Kč' },
  { code: 'HUF', name: 'Hungarian Forint', symbol: 'Ft' },
  { code: 'RON', name: 'Romanian Leu', symbol: 'lei' },
  { code: 'BGN', name: 'Bulgarian Lev', symbol: 'лв' },
  { code: 'TRY', name: 'Turkish Lira', symbol: '₺' },
  { code: 'ALL', name: 'Albanian Lek', symbol: 'L' },
  { code: 'BAM', name: 'Bosnian Mark', symbol: 'KM' },
  { code: 'BYN', name: 'Belarusian Ruble', symbol: 'Br' },
  { code: 'MDL', name: 'Moldovan Leu', symbol: 'L' },
  { code: 'MKD', name: 'Macedonian Denar', symbol: 'ден' },
  { code: 'RSD', name: 'Serbian Dinar', symbol: 'дин' },
  { code: 'UAH', name: 'Ukrainian Hryvnia', symbol: '₴' },
  { code: 'GEL', name: 'Georgian Lari', symbol: '₾' },
  { code: 'AMD', name: 'Armenian Dram', symbol: '֏' },
  { code: 'AZN', name: 'Azerbaijani Manat', symbol: '₼' },
  { code: 'RUB', name: 'Russian Ruble', symbol: '₽' },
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
  CDG: { city: 'Paris', code: 'CDG', country: 'France', airport: 'Charles de Gaulle Airport' },
  AMS: { city: 'Amsterdam', code: 'AMS', country: 'Netherlands', airport: 'Amsterdam Airport Schiphol' },
  FRA: { city: 'Frankfurt', code: 'FRA', country: 'Germany', airport: 'Frankfurt Airport' },
  BCN: { city: 'Barcelona', code: 'BCN', country: 'Spain', airport: 'Barcelona–El Prat Airport' },
  FCO: { city: 'Rome', code: 'FCO', country: 'Italy', airport: 'Leonardo da Vinci–Fiumicino Airport' },
  IST: { city: 'Istanbul', code: 'IST', country: 'Turkey', airport: 'Istanbul Airport' },
  LAX: { city: 'Los Angeles', code: 'LAX', country: 'United States', airport: 'Los Angeles International Airport' },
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
      makeRoute('doh-cdg', AIRPORTS.DOH, AIRPORTS.CDG, {
        artwork: 'paris',
        imageAlt: 'Paris skyline featuring the Eiffel Tower at dusk',
      }),
      makeRoute('doh-ist', AIRPORTS.DOH, AIRPORTS.IST, {
        artwork: 'istanbul',
        imageAlt: 'Istanbul skyline domes and minarets at sunset',
      }),
      makeRoute('doh-sin', AIRPORTS.DOH, AIRPORTS.SIN, {
        artwork: 'singapore',
        imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
      }),
      makeRoute('doh-bom', AIRPORTS.DOH, AIRPORTS.BOM, {
        artwork: 'mumbai',
        imageAlt: 'Mumbai coastline and skyline illustration at sunset',
      }),
      makeRoute('doh-ams', AIRPORTS.DOH, AIRPORTS.AMS, {
        artwork: 'europe',
        imageAlt: 'Amsterdam historic skyline illustration at twilight',
      }),
      makeRoute('doh-goi', AIRPORTS.DOH, AIRPORTS.GOI, {
        artwork: 'goa',
        imageAlt: 'Goa coastline palm trees at sunset illustration',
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
      makeRoute('dxb-cdg', AIRPORTS.DXB, AIRPORTS.CDG, {
        artwork: 'paris',
        imageAlt: 'Paris skyline featuring the Eiffel Tower at dusk',
      }),
      makeRoute('dxb-ist', AIRPORTS.DXB, AIRPORTS.IST, {
        artwork: 'istanbul',
        imageAlt: 'Istanbul skyline domes and minarets at sunset',
      }),
      makeRoute('dxb-sin', AIRPORTS.DXB, AIRPORTS.SIN, {
        artwork: 'singapore',
        imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
      }),
      makeRoute('dxb-fco', AIRPORTS.DXB, AIRPORTS.FCO, {
        artwork: 'europe',
        imageAlt: 'Rome historic skyline illustration at twilight',
      }),
      makeRoute('dxb-doh', AIRPORTS.DXB, AIRPORTS.DOH, {
        artwork: 'doha',
        imageAlt: 'Doha West Bay skyline illustration at dusk',
      }),
      makeRoute('dxb-goi', AIRPORTS.DXB, AIRPORTS.GOI, {
        artwork: 'goa',
        imageAlt: 'Goa coastline palm trees at sunset illustration',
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
      makeRoute('del-sin', AIRPORTS.DEL, AIRPORTS.SIN, {
        artwork: 'singapore',
        imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
      }),
      makeRoute('del-jfk', AIRPORTS.DEL, AIRPORTS.JFK, {
        image: DEST_IMAGES.newYork,
        imageAlt: 'Manhattan skyline with Empire State Building at dusk',
      }),
      makeRoute('del-yyz', AIRPORTS.DEL, AIRPORTS.YYZ, {
        image: DEST_IMAGES.toronto,
        imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
      }),
      makeRoute('del-cdg', AIRPORTS.DEL, AIRPORTS.CDG, {
        artwork: 'paris',
        imageAlt: 'Paris skyline featuring the Eiffel Tower at dusk',
      }),
      makeRoute('del-ist', AIRPORTS.DEL, AIRPORTS.IST, {
        artwork: 'istanbul',
        imageAlt: 'Istanbul skyline domes and minarets at sunset',
      }),
      makeRoute('del-fra', AIRPORTS.DEL, AIRPORTS.FRA, {
        artwork: 'europe',
        imageAlt: 'Frankfurt skyline illustration at twilight',
      }),
    ],
  },
  UK: {
    key: 'UK',
    label: 'United Kingdom (LHR)',
    detectedCity: 'London',
    countryCode: 'GB',
    defaultCurrency: 'GBP',
    routes: [
      makeRoute('lhr-jfk', AIRPORTS.LHR, AIRPORTS.JFK, {
        image: DEST_IMAGES.newYork,
        imageAlt: 'Manhattan skyline with Empire State Building at dusk',
      }),
      makeRoute('lhr-dxb', AIRPORTS.LHR, AIRPORTS.DXB, {
        image: DEST_IMAGES.dubai,
        imageAlt: 'Dubai skyline featuring Burj Khalifa at blue hour',
      }),
      makeRoute('lhr-del', AIRPORTS.LHR, AIRPORTS.DEL, {
        image: DEST_IMAGES.delhi,
        imageAlt: 'India Gate in New Delhi at sunset',
      }),
      makeRoute('lhr-yyz', AIRPORTS.LHR, AIRPORTS.YYZ, {
        image: DEST_IMAGES.toronto,
        imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
      }),
      makeRoute('lhr-cdg', AIRPORTS.LHR, AIRPORTS.CDG, {
        artwork: 'paris',
        imageAlt: 'Paris skyline featuring the Eiffel Tower at dusk',
      }),
      makeRoute('lhr-bcn', AIRPORTS.LHR, AIRPORTS.BCN, {
        artwork: 'europe',
        imageAlt: 'Barcelona skyline illustration at twilight',
      }),
      makeRoute('lhr-doh', AIRPORTS.LHR, AIRPORTS.DOH, {
        artwork: 'doha',
        imageAlt: 'Doha West Bay skyline illustration at dusk',
      }),
      makeRoute('lhr-sin', AIRPORTS.LHR, AIRPORTS.SIN, {
        artwork: 'singapore',
        imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
      }),
      makeRoute('lhr-bkk', AIRPORTS.LHR, AIRPORTS.BKK, {
        artwork: 'bangkok',
        imageAlt: 'Bangkok twilight skyline illustration with temple spires',
      }),
      makeRoute('lhr-ist', AIRPORTS.LHR, AIRPORTS.IST, {
        artwork: 'istanbul',
        imageAlt: 'Istanbul skyline domes and minarets at sunset',
      }),
      makeRoute('lhr-bom', AIRPORTS.LHR, AIRPORTS.BOM, {
        artwork: 'mumbai',
        imageAlt: 'Mumbai coastline and skyline illustration at sunset',
      }),
      makeRoute('lhr-fco', AIRPORTS.LHR, AIRPORTS.FCO, {
        artwork: 'europe',
        imageAlt: 'Rome historic skyline illustration at twilight',
      }),
    ],
  },
  US: {
    key: 'US',
    label: 'United States (JFK)',
    detectedCity: 'New York',
    countryCode: 'US',
    defaultCurrency: 'USD',
    routes: [
      makeRoute('jfk-lhr', AIRPORTS.JFK, AIRPORTS.LHR, {
        image: DEST_IMAGES.london,
        imageAlt: 'Tower Bridge in London illuminated at twilight',
      }),
      makeRoute('jfk-cdg', AIRPORTS.JFK, AIRPORTS.CDG, {
        artwork: 'paris',
        imageAlt: 'Paris skyline featuring the Eiffel Tower at dusk',
      }),
      makeRoute('jfk-dxb', AIRPORTS.JFK, AIRPORTS.DXB, {
        image: DEST_IMAGES.dubai,
        imageAlt: 'Dubai skyline featuring Burj Khalifa at blue hour',
      }),
      makeRoute('jfk-del', AIRPORTS.JFK, AIRPORTS.DEL, {
        image: DEST_IMAGES.delhi,
        imageAlt: 'India Gate in New Delhi at sunset',
      }),
      makeRoute('jfk-yyz', AIRPORTS.JFK, AIRPORTS.YYZ, {
        image: DEST_IMAGES.toronto,
        imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
      }),
      makeRoute('jfk-fco', AIRPORTS.JFK, AIRPORTS.FCO, {
        artwork: 'europe',
        imageAlt: 'Rome historic skyline illustration at twilight',
      }),
      makeRoute('jfk-doh', AIRPORTS.JFK, AIRPORTS.DOH, {
        artwork: 'doha',
        imageAlt: 'Doha West Bay skyline illustration at dusk',
      }),
      makeRoute('jfk-ist', AIRPORTS.JFK, AIRPORTS.IST, {
        artwork: 'istanbul',
        imageAlt: 'Istanbul skyline domes and minarets at sunset',
      }),
      makeRoute('jfk-bcn', AIRPORTS.JFK, AIRPORTS.BCN, {
        artwork: 'europe',
        imageAlt: 'Barcelona skyline illustration at twilight',
      }),
      makeRoute('jfk-bom', AIRPORTS.JFK, AIRPORTS.BOM, {
        artwork: 'mumbai',
        imageAlt: 'Mumbai coastline and skyline illustration at sunset',
      }),
      makeRoute('jfk-sin', AIRPORTS.JFK, AIRPORTS.SIN, {
        artwork: 'singapore',
        imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
      }),
      makeRoute('jfk-lax', AIRPORTS.JFK, AIRPORTS.LAX, {
        artwork: 'goa',
        imageAlt: 'Coastal sunset skyline illustration for Los Angeles',
      }),
    ],
  },
  EU: {
    key: 'EU',
    label: 'Europe (CDG)',
    detectedCity: 'Paris',
    countryCode: 'EU',
    defaultCurrency: 'EUR',
    routes: [
      makeRoute('cdg-jfk', AIRPORTS.CDG, AIRPORTS.JFK, {
        image: DEST_IMAGES.newYork,
        imageAlt: 'Manhattan skyline with Empire State Building at dusk',
      }),
      makeRoute('cdg-lhr', AIRPORTS.CDG, AIRPORTS.LHR, {
        image: DEST_IMAGES.london,
        imageAlt: 'Tower Bridge in London illuminated at twilight',
      }),
      makeRoute('cdg-dxb', AIRPORTS.CDG, AIRPORTS.DXB, {
        image: DEST_IMAGES.dubai,
        imageAlt: 'Dubai skyline featuring Burj Khalifa at blue hour',
      }),
      makeRoute('cdg-bkk', AIRPORTS.CDG, AIRPORTS.BKK, {
        artwork: 'bangkok',
        imageAlt: 'Bangkok twilight skyline illustration with temple spires',
      }),
      makeRoute('cdg-yyz', AIRPORTS.CDG, AIRPORTS.YYZ, {
        image: DEST_IMAGES.toronto,
        imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
      }),
      makeRoute('cdg-del', AIRPORTS.CDG, AIRPORTS.DEL, {
        image: DEST_IMAGES.delhi,
        imageAlt: 'India Gate in New Delhi at sunset',
      }),
      makeRoute('cdg-doh', AIRPORTS.CDG, AIRPORTS.DOH, {
        artwork: 'doha',
        imageAlt: 'Doha West Bay skyline illustration at dusk',
      }),
      makeRoute('cdg-ist', AIRPORTS.CDG, AIRPORTS.IST, {
        artwork: 'istanbul',
        imageAlt: 'Istanbul skyline domes and minarets at sunset',
      }),
      makeRoute('cdg-sin', AIRPORTS.CDG, AIRPORTS.SIN, {
        artwork: 'singapore',
        imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
      }),
      makeRoute('cdg-fco', AIRPORTS.CDG, AIRPORTS.FCO, {
        artwork: 'europe',
        imageAlt: 'Rome historic skyline illustration at twilight',
      }),
      makeRoute('cdg-bcn', AIRPORTS.CDG, AIRPORTS.BCN, {
        artwork: 'europe',
        imageAlt: 'Barcelona skyline illustration at twilight',
      }),
      makeRoute('cdg-bom', AIRPORTS.CDG, AIRPORTS.BOM, {
        artwork: 'mumbai',
        imageAlt: 'Mumbai coastline and skyline illustration at sunset',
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
      makeRoute('gl-lhr-jfk', AIRPORTS.LHR, AIRPORTS.JFK, {
        image: DEST_IMAGES.newYork,
        imageAlt: 'Manhattan skyline with Empire State Building at dusk',
      }),
      makeRoute('gl-dxb-lhr', AIRPORTS.DXB, AIRPORTS.LHR, {
        image: DEST_IMAGES.london,
        imageAlt: 'Tower Bridge in London illuminated at twilight',
      }),
      makeRoute('gl-doh-del', AIRPORTS.DOH, AIRPORTS.DEL, {
        image: DEST_IMAGES.delhi,
        imageAlt: 'India Gate in New Delhi at sunset',
      }),
      makeRoute('gl-cdg-jfk', AIRPORTS.CDG, AIRPORTS.JFK, {
        artwork: 'paris',
        imageAlt: 'Paris skyline featuring the Eiffel Tower at dusk',
      }),
      makeRoute('gl-bkk-sin', AIRPORTS.BKK, AIRPORTS.SIN, {
        artwork: 'singapore',
        imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
      }),
      makeRoute('gl-dxb-yyz', AIRPORTS.DXB, AIRPORTS.YYZ, {
        image: DEST_IMAGES.toronto,
        imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
      }),
      makeRoute('gl-del-bom', AIRPORTS.DEL, AIRPORTS.BOM, {
        artwork: 'mumbai',
        imageAlt: 'Mumbai coastline and skyline illustration at sunset',
      }),
      makeRoute('gl-ist-lhr', AIRPORTS.IST, AIRPORTS.LHR, {
        artwork: 'istanbul',
        imageAlt: 'Istanbul skyline domes and minarets at sunset',
      }),
      makeRoute('gl-fra-bcn', AIRPORTS.FRA, AIRPORTS.BCN, {
        artwork: 'europe',
        imageAlt: 'Barcelona skyline illustration at twilight',
      }),
      makeRoute('gl-doh-dxb', AIRPORTS.DOH, AIRPORTS.DXB, {
        image: DEST_IMAGES.dubai,
        imageAlt: 'Dubai skyline featuring Burj Khalifa at blue hour',
      }),
      makeRoute('gl-del-goi', AIRPORTS.DEL, AIRPORTS.GOI, {
        artwork: 'goa',
        imageAlt: 'Goa coastline palm trees at sunset illustration',
      }),
      makeRoute('gl-lhr-doh', AIRPORTS.LHR, AIRPORTS.DOH, {
        artwork: 'doha',
        imageAlt: 'Doha West Bay skyline illustration at dusk',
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
    if (tz === 'Europe/London') return 'UK';
    if (tz.startsWith('Europe/')) return 'EU';
    if (tz.startsWith('America/')) return 'US';
  } catch {
    // ignore environments without Intl timezone support
  }
  return 'GLOBAL';
}

interface HubAirport {
  city: string;
  code: string;
  country: string;
  airport: string;
}

const COUNTRY_HUBS: Record<string, HubAirport> = {
  // Middle East
  QA: AIRPORTS.DOH,
  AE: AIRPORTS.DXB,
  SA: { city: 'Riyadh', code: 'RUH', country: 'Saudi Arabia', airport: 'King Khalid International Airport' },
  KW: { city: 'Kuwait City', code: 'KWI', country: 'Kuwait', airport: 'Kuwait International Airport' },
  OM: { city: 'Muscat', code: 'MCT', country: 'Oman', airport: 'Muscat International Airport' },
  BH: { city: 'Bahrain', code: 'BAH', country: 'Bahrain', airport: 'Bahrain International Airport' },
  EG: { city: 'Cairo', code: 'CAI', country: 'Egypt', airport: 'Cairo International Airport' },
  JO: { city: 'Amman', code: 'AMM', country: 'Jordan', airport: 'Queen Alia International Airport' },
  TR: AIRPORTS.IST,

  // South Asia
  IN: AIRPORTS.DEL,
  PK: { city: 'Karachi', code: 'KHI', country: 'Pakistan', airport: 'Jinnah International Airport' },
  BD: { city: 'Dhaka', code: 'DAC', country: 'Bangladesh', airport: 'Hazrat Shahjalal International Airport' },
  NP: { city: 'Kathmandu', code: 'KTM', country: 'Nepal', airport: 'Tribhuvan International Airport' },
  LK: { city: 'Colombo', code: 'CMB', country: 'Sri Lanka', airport: 'Bandaranaike International Airport' },

  // Europe & UK
  GB: AIRPORTS.LHR,
  FR: AIRPORTS.CDG,
  DE: AIRPORTS.FRA,
  NL: AIRPORTS.AMS,
  ES: { city: 'Madrid', code: 'MAD', country: 'Spain', airport: 'Adolfo Suárez Madrid–Barajas Airport' },
  IT: AIRPORTS.FCO,
  IE: { city: 'Dublin', code: 'DUB', country: 'Ireland', airport: 'Dublin Airport' },
  CH: { city: 'Zurich', code: 'ZRH', country: 'Switzerland', airport: 'Zurich Airport' },
  SE: { city: 'Stockholm', code: 'ARN', country: 'Sweden', airport: 'Stockholm Arlanda Airport' },
  NO: { city: 'Oslo', code: 'OSL', country: 'Norway', airport: 'Oslo Airport' },
  DK: { city: 'Copenhagen', code: 'CPH', country: 'Denmark', airport: 'Copenhagen Airport' },
  FI: { city: 'Helsinki', code: 'HEL', country: 'Finland', airport: 'Helsinki-Vantaa Airport' },
  AT: { city: 'Vienna', code: 'VIE', country: 'Austria', airport: 'Vienna International Airport' },
  BE: { city: 'Brussels', code: 'BRU', country: 'Belgium', airport: 'Brussels Airport' },
  PT: { city: 'Lisbon', code: 'LIS', country: 'Portugal', airport: 'Humberto Delgado Airport' },
  GR: { city: 'Athens', code: 'ATH', country: 'Greece', airport: 'Athens International Airport' },
  PL: { city: 'Warsaw', code: 'WAW', country: 'Poland', airport: 'Warsaw Chopin Airport' },
  CZ: { city: 'Prague', code: 'PRG', country: 'Czechia', airport: 'Václav Havel Airport Prague' },
  HU: { city: 'Budapest', code: 'BUD', country: 'Hungary', airport: 'Budapest Ferenc Liszt International Airport' },
  RO: { city: 'Bucharest', code: 'OTP', country: 'Romania', airport: 'Henri Coandă International Airport' },

  // Americas
  US: AIRPORTS.JFK,
  CA: AIRPORTS.YYZ,
  MX: { city: 'Mexico City', code: 'MEX', country: 'Mexico', airport: 'Mexico City International Airport' },
  BR: { city: 'São Paulo', code: 'GRU', country: 'Brazil', airport: 'São Paulo/Guarulhos International Airport' },
  AR: { city: 'Buenos Aires', code: 'EZE', country: 'Argentina', airport: 'Ministro Pistarini International Airport' },

  // Asia-Pacific
  SG: AIRPORTS.SIN,
  MY: { city: 'Kuala Lumpur', code: 'KUL', country: 'Malaysia', airport: 'Kuala Lumpur International Airport' },
  TH: AIRPORTS.BKK,
  ID: { city: 'Jakarta', code: 'CGK', country: 'Indonesia', airport: 'Soekarno–Hatta International Airport' },
  PH: { city: 'Manila', code: 'MNL', country: 'Philippines', airport: 'Ninoy Aquino International Airport' },
  VN: { city: 'Ho Chi Minh City', code: 'SGN', country: 'Vietnam', airport: 'Tan Son Nhat International Airport' },
  JP: { city: 'Tokyo', code: 'HND', country: 'Japan', airport: 'Tokyo Haneda Airport' },
  KR: { city: 'Seoul', code: 'ICN', country: 'South Korea', airport: 'Incheon International Airport' },
  HK: { city: 'Hong Kong', code: 'HKG', country: 'Hong Kong', airport: 'Hong Kong International Airport' },
  AU: { city: 'Sydney', code: 'SYD', country: 'Australia', airport: 'Sydney Kingsford Smith Airport' },
  NZ: { city: 'Auckland', code: 'AKL', country: 'New Zealand', airport: 'Auckland Airport' },

  // Africa
  ZA: { city: 'Johannesburg', code: 'JNB', country: 'South Africa', airport: 'O. R. Tambo International Airport' },
  KE: { city: 'Nairobi', code: 'NBO', country: 'Kenya', airport: 'Jomo Kenyatta International Airport' },
  NG: { city: 'Lagos', code: 'LOS', country: 'Nigeria', airport: 'Murtala Muhammed International Airport' },
  MA: { city: 'Casablanca', code: 'CMN', country: 'Morocco', airport: 'Mohammed V International Airport' },
};

const POPULAR_DESTINATION_POOL: Array<{
  airport: HubAirport;
  image?: string;
  artwork?: RouteItem['artwork'];
  imageAlt: string;
}> = [
  {
    airport: AIRPORTS.DXB,
    image: DEST_IMAGES.dubai,
    imageAlt: 'Dubai skyline featuring Burj Khalifa at blue hour',
  },
  {
    airport: AIRPORTS.LHR,
    image: DEST_IMAGES.london,
    imageAlt: 'Tower Bridge in London illuminated at twilight',
  },
  {
    airport: AIRPORTS.JFK,
    image: DEST_IMAGES.newYork,
    imageAlt: 'Manhattan skyline with Empire State Building at dusk',
  },
  {
    airport: AIRPORTS.DEL,
    image: DEST_IMAGES.delhi,
    imageAlt: 'India Gate in New Delhi at sunset',
  },
  {
    airport: AIRPORTS.CDG,
    artwork: 'paris',
    imageAlt: 'Paris skyline featuring the Eiffel Tower at dusk',
  },
  {
    airport: AIRPORTS.YYZ,
    image: DEST_IMAGES.toronto,
    imageAlt: 'Toronto skyline with CN Tower over Lake Ontario',
  },
  {
    airport: AIRPORTS.DOH,
    artwork: 'doha',
    imageAlt: 'Doha West Bay skyline illustration at dusk',
  },
  {
    airport: AIRPORTS.IST,
    artwork: 'istanbul',
    imageAlt: 'Istanbul skyline domes and minarets at sunset',
  },
  {
    airport: AIRPORTS.SIN,
    artwork: 'singapore',
    imageAlt: 'Singapore Marina Bay skyline illustration at twilight',
  },
  {
    airport: AIRPORTS.BKK,
    artwork: 'bangkok',
    imageAlt: 'Bangkok twilight skyline illustration with temple spires',
  },
  {
    airport: AIRPORTS.BOM,
    artwork: 'mumbai',
    imageAlt: 'Mumbai coastline and skyline illustration at sunset',
  },
  {
    airport: AIRPORTS.BCN,
    artwork: 'europe',
    imageAlt: 'Barcelona skyline illustration at twilight',
  },
  {
    airport: AIRPORTS.GOI,
    artwork: 'goa',
    imageAlt: 'Goa coastline palm trees at sunset illustration',
  },
];

const CURATED_COUNTRY_TO_REGION: Record<string, RegionKey> = {
  QA: 'QA',
  AE: 'AE',
  IN: 'IN',
  GB: 'UK',
  US: 'US',
};

export interface ResolvedPopularRoutes {
  configKey: string;
  detectedCity: string | null;
  routes: RouteItem[];
}

export function getPopularRoutesForCountry(
  countryCode: string | null | undefined,
  fallbackRegion: RegionKey
): ResolvedPopularRoutes {
  const cc = countryCode ? countryCode.trim().toUpperCase() : '';

  if (cc && CURATED_COUNTRY_TO_REGION[cc]) {
    const curated = routesByRegion[CURATED_COUNTRY_TO_REGION[cc]];
    return {
      configKey: `curated:${curated.key}`,
      detectedCity: curated.detectedCity,
      routes: curated.routes,
    };
  }

  // Exact European preset selected explicitly (cc === 'EU' or 'FR')
  if (cc === 'EU' || cc === 'FR') {
    const curated = routesByRegion.EU;
    return {
      configKey: 'curated:EU',
      detectedCity: curated.detectedCity,
      routes: curated.routes,
    };
  }

  // Any other detected country with a major international hub airport
  const hub = cc ? COUNTRY_HUBS[cc] : undefined;
  if (hub) {
    const routes = POPULAR_DESTINATION_POOL.filter(
      (dest) => dest.airport.code !== hub.code
    )
      .slice(0, 12)
      .map((dest) =>
        makeRoute(`${hub.code.toLowerCase()}-${dest.airport.code.toLowerCase()}`, hub, dest.airport, {
          image: dest.image,
          artwork: dest.artwork,
          imageAlt: dest.imageAlt,
        })
      );

    return {
      configKey: `country:${cc}:${hub.code}`,
      detectedCity: hub.city,
      routes,
    };
  }

  const fallback = routesByRegion[fallbackRegion];
  return {
    configKey: `region:${fallback.key}`,
    detectedCity: fallback.detectedCity,
    routes: fallback.routes,
  };
}

const TIMEZONE_TO_COUNTRY: Record<string, string> = {
  'Asia/Qatar': 'QA',
  'Asia/Dubai': 'AE',
  'Asia/Riyadh': 'SA',
  'Asia/Kuwait': 'KW',
  'Asia/Muscat': 'OM',
  'Asia/Bahrain': 'BH',
  'Africa/Cairo': 'EG',
  'Asia/Amman': 'JO',
  'Europe/Istanbul': 'TR',
  'Asia/Kolkata': 'IN',
  'Asia/Calcutta': 'IN',
  'Asia/Karachi': 'PK',
  'Asia/Dhaka': 'BD',
  'Asia/Kathmandu': 'NP',
  'Asia/Colombo': 'LK',
  'Europe/London': 'GB',
  'Europe/Paris': 'FR',
  'Europe/Berlin': 'DE',
  'Europe/Amsterdam': 'NL',
  'Europe/Madrid': 'ES',
  'Europe/Rome': 'IT',
  'Europe/Dublin': 'IE',
  'Europe/Zurich': 'CH',
  'Europe/Stockholm': 'SE',
  'Europe/Oslo': 'NO',
  'Europe/Copenhagen': 'DK',
  'Europe/Helsinki': 'FI',
  'Europe/Vienna': 'AT',
  'Europe/Brussels': 'BE',
  'Europe/Lisbon': 'PT',
  'Europe/Athens': 'GR',
  'Europe/Warsaw': 'PL',
  'Europe/Prague': 'CZ',
  'Europe/Budapest': 'HU',
  'Europe/Bucharest': 'RO',
  'Asia/Singapore': 'SG',
  'Asia/Kuala_Lumpur': 'MY',
  'Asia/Bangkok': 'TH',
  'Asia/Jakarta': 'ID',
  'Asia/Manila': 'PH',
  'Asia/Ho_Chi_Minh': 'VN',
  'Asia/Tokyo': 'JP',
  'Asia/Seoul': 'KR',
  'Asia/Hong_Kong': 'HK',
  'Australia/Sydney': 'AU',
  'Australia/Melbourne': 'AU',
  'Pacific/Auckland': 'NZ',
  'Africa/Johannesburg': 'ZA',
  'Africa/Nairobi': 'KE',
  'Africa/Lagos': 'NG',
  'Africa/Casablanca': 'MA',
  'America/Toronto': 'CA',
  'America/Vancouver': 'CA',
  'America/Mexico_City': 'MX',
  'America/Sao_Paulo': 'BR',
  'America/Argentina/Buenos_Aires': 'AR',
};

export function detectCountryCodeFromTimezone(): string | null {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (TIMEZONE_TO_COUNTRY[tz]) return TIMEZONE_TO_COUNTRY[tz];
    if (tz.startsWith('America/')) return 'US';
    if (tz.startsWith('Europe/')) return 'DE';
  } catch {
    // ignore environments without Intl timezone support
  }
  return null;
}
