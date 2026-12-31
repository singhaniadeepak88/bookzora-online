import { CurrencyCode, RegionKey } from '../data/routes';

export type LanguageCode = 'en' | 'hi' | 'ar';

export interface LanguageOption {
  code: LanguageCode;
  label: string;
  nativeLabel: string;
  dir: 'ltr' | 'rtl';
}

export const LANGUAGES: LanguageOption[] = [
  { code: 'en', label: 'English', nativeLabel: 'English', dir: 'ltr' },
  { code: 'hi', label: 'Hindi', nativeLabel: 'हिन्दी', dir: 'ltr' },
  { code: 'ar', label: 'Arabic', nativeLabel: 'العربية', dir: 'rtl' },
];

export interface CountryOption {
  code: string;
  name: string;
  currency: CurrencyCode;
  regionKey: RegionKey;
}

export const COUNTRIES: CountryOption[] = [
  { code: 'QA', name: 'Qatar', currency: 'QAR', regionKey: 'QA' },
  { code: 'AE', name: 'United Arab Emirates', currency: 'AED', regionKey: 'AE' },
  { code: 'IN', name: 'India', currency: 'INR', regionKey: 'IN' },
  { code: 'GB', name: 'United Kingdom', currency: 'GBP', regionKey: 'UK' },
  { code: 'US', name: 'United States', currency: 'USD', regionKey: 'US' },
  { code: 'EU', name: 'Europe', currency: 'EUR', regionKey: 'EU' },
  { code: 'SA', name: 'Saudi Arabia', currency: 'SAR', regionKey: 'GLOBAL' },
  { code: 'KW', name: 'Kuwait', currency: 'KWD', regionKey: 'GLOBAL' },
  { code: 'PK', name: 'Pakistan', currency: 'PKR', regionKey: 'GLOBAL' },
  { code: 'BD', name: 'Bangladesh', currency: 'BDT', regionKey: 'GLOBAL' },
  { code: 'NP', name: 'Nepal', currency: 'NPR', regionKey: 'GLOBAL' },
  { code: 'LK', name: 'Sri Lanka', currency: 'LKR', regionKey: 'GLOBAL' },
];

export const HEADER_LABELS: Record<
  LanguageCode,
  { flights: string; country: string; language: string; globeAria: string }
> = {
  en: {
    flights: 'Flights',
    country: 'Country',
    language: 'Language',
    globeAria: 'Select country and language',
  },
  hi: {
    flights: 'फ़्लाइट्स',
    country: 'देश',
    language: 'भाषा',
    globeAria: 'देश और भाषा चुनें',
  },
  ar: {
    flights: 'رحلات',
    country: 'الدولة',
    language: 'اللغة',
    globeAria: 'اختر الدولة واللغة',
  },
};

export const COUNTRY_STORAGE_KEY = 'bookzora_country';
export const LANGUAGE_STORAGE_KEY = 'bookzora_language';

export function isValidLanguage(value: string | null): value is LanguageCode {
  return value === 'en' || value === 'hi' || value === 'ar';
}

export function getSavedLanguage(): LanguageCode {
  try {
    const saved = localStorage.getItem(LANGUAGE_STORAGE_KEY);
    if (isValidLanguage(saved)) return saved;
  } catch {
    // ignore storage errors
  }
  return 'en';
}

export function getSavedCountry(): string | null {
  try {
    const saved = localStorage.getItem(COUNTRY_STORAGE_KEY);
    if (saved && COUNTRIES.some((c) => c.code === saved.toUpperCase())) {
      return saved.toUpperCase();
    }
  } catch {
    // ignore storage errors
  }
  return null;
}

export function applyDocumentLanguage(lang: LanguageCode): void {
  const opt = LANGUAGES.find((l) => l.code === lang) ?? LANGUAGES[0];
  document.documentElement.lang = opt.code;
  document.documentElement.dir = opt.dir;
}
