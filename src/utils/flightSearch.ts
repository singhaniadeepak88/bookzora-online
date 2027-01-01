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
  GB: 'GBP',
  DE: 'EUR',
  FR: 'EUR',
  IT: 'EUR',
  ES: 'EUR',
  NL: 'EUR',
  IE: 'EUR',
  AT: 'EUR',
  BE: 'EUR',
  PT: 'EUR',
  GR: 'EUR',
  FI: 'EUR',
  HR: 'EUR',
  CY: 'EUR',
  EE: 'EUR',
  LV: 'EUR',
  LT: 'EUR',
  LU: 'EUR',
  MT: 'EUR',
  SK: 'EUR',
  SI: 'EUR',
  BG: 'EUR',
  CH: 'CHF',
  LI: 'CHF',
  NO: 'NOK',
  SE: 'SEK',
  DK: 'DKK',
  IS: 'ISK',
  PL: 'PLN',
  CZ: 'CZK',
  HU: 'HUF',
  RO: 'RON',
  TR: 'TRY',
  AL: 'ALL',
  BA: 'BAM',
  BY: 'BYN',
  MD: 'MDL',
  MK: 'MKD',
  RS: 'RSD',
  UA: 'UAH',
  GE: 'GEL',
  AM: 'AMD',
  AZ: 'AZN',
  RU: 'RUB',
  AE: 'AED',
  SA: 'SAR',
  KW: 'KWD',
  PK: 'PKR',
  BD: 'BDT',
  NP: 'NPR',
  LK: 'LKR',
};

const EU_COUNTRY_CODES = new Set([
  'DE',
  'FR',
  'IT',
  'ES',
  'NL',
  'IE',
  'AT',
  'BE',
  'PT',
  'GR',
  'SE',
  'FI',
  'DK',
  'NO',
  'CH',
  'IS',
  'LI',
  'PL',
  'CZ',
  'HU',
  'RO',
  'BG',
  'HR',
  'CY',
  'EE',
  'LV',
  'LT',
  'LU',
  'MT',
  'SK',
  'SI',
  'AL',
  'BA',
  'BY',
  'MD',
  'MK',
  'RS',
  'UA',
  'GE',
  'AM',
  'AZ',
  'TR',
  'RU',
]);

function mapCountryToRegion(countryCode: string | null): RegionKey {
  if (countryCode === 'QA') return 'QA';
  if (countryCode === 'AE') return 'AE';
  if (countryCode === 'IN') return 'IN';
  if (countryCode === 'GB') return 'UK';
  if (countryCode === 'US') return 'US';
  if (countryCode && EU_COUNTRY_CODES.has(countryCode)) return 'EU';
  return 'GLOBAL';
}

export function detectCurrencyFromTimezone(): CurrencyCode {
  try {
    const tz = Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    if (tz === 'Asia/Qatar') return 'QAR';
    if (tz === 'Asia/Dubai') return 'AED';
    if (tz === 'Asia/Riyadh') return 'SAR';
    if (tz === 'Asia/Kuwait') return 'KWD';
    if (tz === 'Asia/Kolkata' || tz === 'Asia/Calcutta') return 'INR';
    if (tz === 'Asia/Karachi') return 'PKR';
    if (tz === 'Asia/Dhaka') return 'BDT';
    if (tz === 'Asia/Kathmandu') return 'NPR';
    if (tz === 'Asia/Colombo') return 'LKR';
    if (tz === 'Europe/London') return 'GBP';
    if (tz.startsWith('Europe/')) return 'EUR';
  } catch {
    // ignore environments without Intl timezone support
  }
  return 'USD';
}

export async function detectUserLocation(signal?: AbortSignal): Promise<DetectedLocation | null> {
  // Primary: Cloudflare Worker /api/geo (instant, no third-party blocker issues)
  try {
    const res = await fetch('/api/geo', { signal });
    if (res.ok && (res.headers.get('content-type') || '').includes('application/json')) {
      const data = await res.json();
      if (data && typeof data.countryCode === 'string' && /^[A-Z]{2}$/i.test(data.countryCode)) {
        const cc = data.countryCode.toUpperCase();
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

  // Fallback 1: ipwho.is (HTTPS, CORS-friendly, no key required)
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

  // Fallback 2: ipapi.co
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

export const LAST_SEARCH_STORAGE_KEY = 'bookzora_last_search';

export interface SavedSearchState {
  fromAirport: AirportOption | null;
  toAirport: AirportOption | null;
  tripType: TripType;
  departureDate: string;
  returnDate: string;
  adults: number;
  children: number;
  infants: number;
  cabinClass: CabinClass;
}

const VALID_TRIP_TYPES: TripType[] = ['ONE WAY', 'ROUND TRIP', 'MULTI CITY'];
const VALID_CABIN_CLASSES: CabinClass[] = ['Economy', 'Premium Economy', 'Business', 'First'];

function isValidAirportOption(value: unknown): value is AirportOption {
  if (!value || typeof value !== 'object') return false;
  const candidate = value as Partial<AirportOption>;
  return (
    typeof candidate.code === 'string' &&
    /^[A-Z]{3}$/.test(candidate.code.toUpperCase()) &&
    typeof candidate.city === 'string' &&
    candidate.city.trim().length > 0
  );
}

function isIsoDate(value: unknown): value is string {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
}

export function getDateOffsetIso(daysAhead: number): string {
  const d = new Date();
  d.setDate(d.getDate() + daysAhead);
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const day = String(d.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function saveLastFlightSearch(state: SavedSearchState): void {
  try {
    sessionStorage.setItem(LAST_SEARCH_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // ignore storage restrictions
  }
}

export function loadLastFlightSearch(): SavedSearchState | null {
  try {
    const raw = sessionStorage.getItem(LAST_SEARCH_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as Partial<SavedSearchState> | null;
    if (!parsed || typeof parsed !== 'object') return null;

    const todayIso = getDateOffsetIso(0);
    const defaultDeparture = getDateOffsetIso(1);
    const defaultReturn = getDateOffsetIso(8);

    const fromAirport = isValidAirportOption(parsed.fromAirport)
      ? {
          ...parsed.fromAirport,
          code: parsed.fromAirport.code.toUpperCase(),
        }
      : null;
    const toAirport = isValidAirportOption(parsed.toAirport)
      ? {
          ...parsed.toAirport,
          code: parsed.toAirport.code.toUpperCase(),
        }
      : null;

    const tripType: TripType =
      parsed.tripType && VALID_TRIP_TYPES.includes(parsed.tripType)
        ? parsed.tripType
        : 'ONE WAY';
    const cabinClass: CabinClass =
      parsed.cabinClass && VALID_CABIN_CLASSES.includes(parsed.cabinClass)
        ? parsed.cabinClass
        : 'Economy';

    const departureDate =
      isIsoDate(parsed.departureDate) && parsed.departureDate >= todayIso
        ? parsed.departureDate
        : defaultDeparture;
    const returnDate =
      isIsoDate(parsed.returnDate) && parsed.returnDate >= departureDate
        ? parsed.returnDate
        : defaultReturn >= departureDate
          ? defaultReturn
          : departureDate;

    const adults =
      typeof parsed.adults === 'number' && Number.isFinite(parsed.adults)
        ? Math.min(9, Math.max(1, Math.round(parsed.adults)))
        : 1;
    const children =
      typeof parsed.children === 'number' && Number.isFinite(parsed.children)
        ? Math.min(8, Math.max(0, Math.round(parsed.children)))
        : 0;
    const infants =
      typeof parsed.infants === 'number' && Number.isFinite(parsed.infants)
        ? Math.min(adults, Math.max(0, Math.round(parsed.infants)))
        : 0;

    return {
      fromAirport,
      toAirport,
      tripType,
      departureDate,
      returnDate,
      adults,
      children,
      infants,
      cabinClass,
    };
  } catch {
    return null;
  }
}

export interface ParsedFlightSearch {
  fromCode: string;
  toCode: string;
  departureDate: string; // YYYY-MM-DD
  returnDate: string | null; // YYYY-MM-DD
  classCode: string;
  passengers: string;
}

function ddmmyyToIso(dd: string, mm: string, referenceIso: string): string | null {
  const day = Number(dd);
  const month = Number(mm);
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;

  const [refY] = referenceIso.split('-').map(Number);
  const candidate = `${refY}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  if (candidate < referenceIso) {
    return `${refY + 1}-${String(month).padStart(2, '0')}-${String(day).padStart(2, '0')}`;
  }
  return candidate;
}

function isoToDays(iso: string): number {
  const [y, m, d] = iso.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
}

function addDaysIso(iso: string, delta: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + delta));
  return `${dt.getUTCFullYear()}-${String(dt.getUTCMonth() + 1).padStart(2, '0')}-${String(
    dt.getUTCDate()
  ).padStart(2, '0')}`;
}

export function parseFlightSearchParam(flightSearch: string | null): ParsedFlightSearch | null {
  if (!flightSearch) return null;
  const match = flightSearch
    .trim()
    .match(/^([A-Z]{3})(\d{2})(\d{2})([A-Z]{3})(?:(\d{2})(\d{2}))?([wcf]?)(\d+)$/i);
  if (!match) return null;

  const fromCode = match[1].toUpperCase();
  const depDay = match[2];
  const depMonth = match[3];
  const toCode = match[4].toUpperCase();
  const retDay = match[5];
  const retMonth = match[6];
  const classCode = (match[7] || '').toLowerCase();
  const passengers = match[8];

  const todayIso = getDateOffsetIso(0);
  const departureDate = ddmmyyToIso(depDay, depMonth, todayIso);
  if (!departureDate) return null;

  const returnDate =
    retDay && retMonth ? ddmmyyToIso(retDay, retMonth, departureDate) : null;

  return {
    fromCode,
    toCode,
    departureDate,
    returnDate,
    classCode,
    passengers,
  };
}

export function replaceFlightSearchDepartureDate(
  parsed: ParsedFlightSearch,
  nextDepartureIso: string,
  currency: CurrencyCode
): { url: string; nextReturnIso: string | null } {
  const depDDMM = formatDateDDMM(nextDepartureIso);
  let nextReturnIso: string | null = null;
  let retDDMM = '';

  if (parsed.returnDate) {
    const durationDays = Math.max(0, isoToDays(parsed.returnDate) - isoToDays(parsed.departureDate));
    nextReturnIso = addDaysIso(nextDepartureIso, durationDays);
    retDDMM = formatDateDDMM(nextReturnIso);
  }

  const nextSearch = `${parsed.fromCode}${depDDMM}${parsed.toCode}${retDDMM}${parsed.classCode}${parsed.passengers}`;
  return {
    url: `/results?flightSearch=${nextSearch}&currency=${currency.toUpperCase()}`,
    nextReturnIso,
  };
}
