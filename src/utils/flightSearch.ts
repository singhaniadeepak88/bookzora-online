import { CurrencyCode, RegionKey } from '../data/routes';

export interface AirportOption {
  code: string;
  city: string;
  country: string;
  airport: string;
  type?: 'airport' | 'city';
}

export const FALLBACK_AIRPORTS: AirportOption[] = [
  { code: 'PAT', city: 'Patna', country: 'India', airport: 'Jay Prakash Narayan International Airport', type: 'airport' },
  { code: 'DEL', city: 'Delhi', country: 'India', airport: 'Indira Gandhi International Airport', type: 'airport' },
  { code: 'BOM', city: 'Mumbai', country: 'India', airport: 'Chhatrapati Shivaji Maharaj International', type: 'airport' },
  { code: 'LKO', city: 'Lucknow', country: 'India', airport: 'Chaudhary Charan Singh International', type: 'airport' },
  { code: 'CCU', city: 'Kolkata', country: 'India', airport: 'Netaji Subhas Chandra Bose International', type: 'airport' },
  { code: 'BLR', city: 'Bengaluru', country: 'India', airport: 'Kempegowda International Airport', type: 'airport' },
  { code: 'GOI', city: 'Goa', country: 'India', airport: 'Goa Dabolim Airport', type: 'airport' },
  { code: 'COK', city: 'Kochi', country: 'India', airport: 'Cochin International Airport', type: 'airport' },
  { code: 'DOH', city: 'Doha', country: 'Qatar', airport: 'Hamad International Airport', type: 'airport' },
  { code: 'DXB', city: 'Dubai', country: 'UAE', airport: 'Dubai International Airport', type: 'airport' },
  { code: 'AUH', city: 'Abu Dhabi', country: 'UAE', airport: 'Zayed International Airport', type: 'airport' },
  { code: 'RUH', city: 'Riyadh', country: 'Saudi Arabia', airport: 'King Khalid International Airport', type: 'airport' },
  { code: 'KWI', city: 'Kuwait City', country: 'Kuwait', airport: 'Kuwait International Airport', type: 'airport' },
  { code: 'LHR', city: 'London', country: 'United Kingdom', airport: 'Heathrow Airport', type: 'airport' },
  { code: 'YYZ', city: 'Toronto', country: 'Canada', airport: 'Toronto Pearson International Airport', type: 'airport' },
  { code: 'JFK', city: 'New York', country: 'United States', airport: 'John F. Kennedy International Airport', type: 'airport' },
  { code: 'BKK', city: 'Bangkok', country: 'Thailand', airport: 'Suvarnabhumi Airport', type: 'airport' },
  { code: 'SIN', city: 'Singapore', country: 'Singapore', airport: 'Singapore Changi Airport', type: 'airport' },
  { code: 'DAC', city: 'Dhaka', country: 'Bangladesh', airport: 'Hazrat Shahjalal International Airport', type: 'airport' },
  { code: 'KTM', city: 'Kathmandu', country: 'Nepal', airport: 'Tribhuvan International Airport', type: 'airport' },
  { code: 'CMB', city: 'Colombo', country: 'Sri Lanka', airport: 'Bandaranaike International Airport', type: 'airport' },
  { code: 'KHI', city: 'Karachi', country: 'Pakistan', airport: 'Jinnah International Airport', type: 'airport' },
];

export function filterFallbackAirports(query: string): AirportOption[] {
  const q = query.trim().toLowerCase();
  if (!q) {
    return FALLBACK_AIRPORTS.slice(0, 8);
  }

  const scored = FALLBACK_AIRPORTS.map((item) => {
    const code = item.code.toLowerCase();
    const city = item.city.toLowerCase();
    const country = item.country.toLowerCase();
    const airport = item.airport.toLowerCase();

    let score = 0;
    if (code === q) score = 100;
    else if (code.startsWith(q)) score = 80;
    else if (city.startsWith(q)) score = 70;
    else if (city.includes(q)) score = 50;
    else if (airport.includes(q)) score = 40;
    else if (country.startsWith(q)) score = 35;
    else if (country.includes(q)) score = 20;

    return { item, score };
  })
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.item);

  return scored.slice(0, 8);
}

interface TravelpayoutsPlace {
  code?: string;
  name?: string;
  city_name?: string;
  country_name?: string;
  type?: 'airport' | 'city';
}

export async function searchAirports(
  query: string,
  signal?: AbortSignal
): Promise<AirportOption[]> {
  const trimmed = query.trim();
  const localMatches = filterFallbackAirports(trimmed);

  if (trimmed.length < 2) {
    return localMatches;
  }

  const upper = trimmed.toUpperCase();
  const isThreeLetterCode = /^[A-Z]{3}$/.test(upper);

  try {
    const url = `https://autocomplete.travelpayouts.com/places2?term=${encodeURIComponent(
      trimmed
    )}&locale=en&types[]=airport&types[]=city`;

    const res = await fetch(url, { signal });
    if (!res.ok) throw new Error(`Autocomplete failed: ${res.status}`);

    const data = (await res.json()) as TravelpayoutsPlace[];
    if (!Array.isArray(data) || data.length === 0) {
      return appendCustomCodeIfNeeded(localMatches, upper, isThreeLetterCode);
    }

    const mapped: AirportOption[] = [];
    const seen = new Set<string>();

    for (const place of data) {
      const code = (place.code || '').toUpperCase().trim();
      if (!code || seen.has(code)) continue;
      seen.add(code);

      const fallbackMatch = FALLBACK_AIRPORTS.find((f) => f.code === code);
      const city =
        place.type === 'city'
          ? place.name || place.city_name || fallbackMatch?.city || code
          : place.city_name || fallbackMatch?.city || place.name || code;
      const country = place.country_name || fallbackMatch?.country || '';
      const airport =
        place.type === 'city'
          ? 'All airports'
          : place.name || fallbackMatch?.airport || `${city} Airport`;

      mapped.push({
        code,
        city,
        country,
        airport,
        type: place.type,
      });

      if (mapped.length >= 10) break;
    }

    // Merge matching fallback entries (e.g., if searching by airport name not returned by API)
    for (const fb of localMatches) {
      if (!seen.has(fb.code) && mapped.length < 10) {
        seen.add(fb.code);
        mapped.push(fb);
      }
    }

    return appendCustomCodeIfNeeded(mapped, upper, isThreeLetterCode);
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') {
      throw err;
    }
    return appendCustomCodeIfNeeded(localMatches, upper, isThreeLetterCode);
  }
}

function appendCustomCodeIfNeeded(
  list: AirportOption[],
  upperQuery: string,
  isThreeLetterCode: boolean
): AirportOption[] {
  if (!isThreeLetterCode) return list;
  if (list.some((item) => item.code === upperQuery)) return list;
  return [
    ...list,
    {
      code: upperQuery,
      city: upperQuery,
      country: 'Airport code',
      airport: `Use IATA code ${upperQuery}`,
      type: 'airport',
    },
  ];
}

export function formatAirportDisplay(option: AirportOption | null): string {
  if (!option) return '';
  return `${option.city} (${option.code})`;
}

export interface DetectedLocation {
  regionKey: RegionKey;
  currency: CurrencyCode;
  countryCode: string | null;
  city: string | null;
}

const COUNTRY_TO_CURRENCY: Record<string, CurrencyCode> = {
  QA: 'QAR',
  IN: 'INR',
  US: 'USD',
  AE: 'AED',
  SA: 'SAR',
  KW: 'KWD',
  PK: 'PKR',
  BD: 'BDT',
  NP: 'NPR',
  LK: 'LKR',
};

function mapCountryToRegion(countryCode: string | null): RegionKey {
  if (countryCode === 'QA') return 'QA';
  if (countryCode === 'AE') return 'AE';
  if (countryCode === 'IN') return 'IN';
  return 'GLOBAL';
}

export async function detectUserLocation(signal?: AbortSignal): Promise<DetectedLocation | null> {
  // Primary: ipwho.is (HTTPS, CORS-friendly, no key required)
  try {
    const res = await fetch('https://ipwho.is/', { signal });
    if (res.ok) {
      const data = await res.json();
      if (data && data.success !== false && data.country_code) {
        const cc = String(data.country_code).toUpperCase();
        return {
          regionKey: mapCountryToRegion(cc),
          currency: COUNTRY_TO_CURRENCY[cc] || 'USD',
          countryCode: cc,
          city: typeof data.city === 'string' && data.city.trim() ? data.city.trim() : null,
        };
      }
    }
  } catch (err) {
    if ((err as Error)?.name === 'AbortError') return null;
  }

  // Fallback: ipapi.co
  try {
    const res = await fetch('https://ipapi.co/json/', { signal });
    if (res.ok) {
      const data = await res.json();
      if (data && data.country_code) {
        const cc = String(data.country_code).toUpperCase();
        return {
          regionKey: mapCountryToRegion(cc),
          currency: COUNTRY_TO_CURRENCY[cc] || 'USD',
          countryCode: cc,
          city: typeof data.city === 'string' && data.city.trim() ? data.city.trim() : null,
        };
      }
    }
  } catch {
    // silently ignore failed IP lookup
  }

  return null;
}

export type CabinClass = 'Economy' | 'Premium Economy' | 'Business' | 'First';
export type TripType = 'ONE WAY' | 'ROUND TRIP' | 'MULTI CITY';

const CLASS_CODE_MAP: Record<CabinClass, string> = {
  Economy: '',
  'Premium Economy': 'w',
  Business: 'c',
  First: 'f',
};

function formatDateDDMM(isoDate: string): string {
  const [, month, day] = isoDate.split('-');
  if (!day || !month) return '';
  return `${day.padStart(2, '0')}${month.padStart(2, '0')}`;
}

export interface FlightSearchParams {
  fromCode: string;
  toCode: string;
  departureDate: string; // YYYY-MM-DD
  returnDate?: string; // YYYY-MM-DD
  tripType: TripType;
  cabinClass: CabinClass;
  adults: number;
  children: number;
  infants: number;
  currency: CurrencyCode;
}

/**
 * Formats exact Travelpayouts redirect URL:
 * /results?flightSearch={FROM}{DDMM}{TO}{RETURN_DDMM_IF_ROUNDTRIP}{CLASS_CODE}{ADULTS}{CHILDREN_IF_GT_0}{INFANTS_IF_GT_0}&currency={SELECTED_CURRENCY}
 */
export function buildTravelpayoutsUrl(params: FlightSearchParams): string {
  const from = params.fromCode.toUpperCase().trim();
  const to = params.toCode.toUpperCase().trim();
  const dep = formatDateDDMM(params.departureDate);
  const ret =
    params.tripType === 'ROUND TRIP' && params.returnDate
      ? formatDateDDMM(params.returnDate)
      : '';
  const classCode = CLASS_CODE_MAP[params.cabinClass] ?? '';
  const adults = String(Math.max(1, params.adults));
  const children = params.children > 0 ? String(params.children) : '';
  const infants = params.infants > 0 ? String(params.infants) : '';

  const flightSearch = `${from}${dep}${to}${ret}${classCode}${adults}${children}${infants}`;
  return `/results?flightSearch=${flightSearch}&currency=${params.currency}`;
}
