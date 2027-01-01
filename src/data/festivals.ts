export type FestivalTheme =
  | 'new-year'
  | 'winter'
  | 'saffron'
  | 'emerald'
  | 'crimson'
  | 'royal';

export interface FestivalEvent {
  id: string;
  scope: 'global' | 'country';
  /** ISO-3166 alpha-2 uppercase country codes (ignored when scope is 'global'). */
  countries?: string[];
  /** Fixed annual month-day in 'MM-DD' format. */
  fixedDate?: string;
  /** Variable lunar/calendar dates in 'YYYY-MM-DD' format. */
  dates?: string[];
  theme: FestivalTheme;
  /** Greeting headline. '{year}' is replaced with the visitor's local year. */
  title: string;
  subtitle: string;
}

export interface ActiveFestival extends FestivalEvent {
  dateKey: string;
  resolvedTitle: string;
}

const EID_COUNTRIES = [
  'PK',
  'BD',
  'AE',
  'QA',
  'SA',
  'KW',
  'OM',
  'BH',
  'MY',
  'ID',
  'TR',
  'EG',
  'JO',
  'IN',
];

export const FESTIVAL_EVENTS: FestivalEvent[] = [
  // Global / International holidays (shown to every visitor worldwide)
  {
    id: 'new-year-day',
    scope: 'global',
    fixedDate: '01-01',
    theme: 'new-year',
    title: 'Happy New Year {year}',
    subtitle: 'Wishing you safe travels, new adventures, and joyful journeys ahead.',
  },
  {
    id: 'christmas-day',
    scope: 'global',
    fixedDate: '12-25',
    theme: 'winter',
    title: "Season's Greetings & Merry Christmas",
    subtitle: 'Warm wishes from bookzora.online — wherever the holidays take you.',
  },
  {
    id: 'new-years-eve',
    scope: 'global',
    fixedDate: '12-31',
    theme: 'new-year',
    title: "Happy New Year's Eve",
    subtitle: 'Thank you for flying with bookzora.online this year. Wishing you a bright year ahead.',
  },

  // Country-specific fixed national days
  {
    id: 'in-republic-day',
    scope: 'country',
    countries: ['IN'],
    fixedDate: '01-26',
    theme: 'saffron',
    title: 'Happy Republic Day, India',
    subtitle: 'Warm wishes from bookzora.online on this proud occasion.',
  },
  {
    id: 'in-independence-day',
    scope: 'country',
    countries: ['IN'],
    fixedDate: '08-15',
    theme: 'saffron',
    title: 'Happy Independence Day, India',
    subtitle: 'Warm wishes to travelers across India from bookzora.online.',
  },
  {
    id: 'pk-day',
    scope: 'country',
    countries: ['PK'],
    fixedDate: '03-23',
    theme: 'emerald',
    title: 'Happy Pakistan Day',
    subtitle: 'Warm wishes to travelers across Pakistan from bookzora.online.',
  },
  {
    id: 'pk-independence-day',
    scope: 'country',
    countries: ['PK'],
    fixedDate: '08-14',
    theme: 'emerald',
    title: 'Happy Independence Day, Pakistan',
    subtitle: 'Warm wishes from bookzora.online on this special day.',
  },
  {
    id: 'bd-independence-day',
    scope: 'country',
    countries: ['BD'],
    fixedDate: '03-26',
    theme: 'emerald',
    title: 'Happy Independence Day, Bangladesh',
    subtitle: 'Warm wishes to travelers across Bangladesh from bookzora.online.',
  },
  {
    id: 'bd-victory-day',
    scope: 'country',
    countries: ['BD'],
    fixedDate: '12-16',
    theme: 'emerald',
    title: 'Happy Victory Day, Bangladesh',
    subtitle: 'Warm wishes from bookzora.online on this proud occasion.',
  },
  {
    id: 'np-constitution-day',
    scope: 'country',
    countries: ['NP'],
    fixedDate: '09-20',
    theme: 'crimson',
    title: 'Happy Constitution Day, Nepal',
    subtitle: 'Warm wishes to travelers across Nepal from bookzora.online.',
  },
  {
    id: 'qa-national-day',
    scope: 'country',
    countries: ['QA'],
    fixedDate: '12-18',
    theme: 'crimson',
    title: 'Happy Qatar National Day',
    subtitle: 'Warm wishes to everyone in Qatar from bookzora.online.',
  },
  {
    id: 'ae-national-day',
    scope: 'country',
    countries: ['AE'],
    fixedDate: '12-02',
    theme: 'emerald',
    title: 'Happy UAE National Day',
    subtitle: 'Warm wishes to everyone across the UAE from bookzora.online.',
  },
  {
    id: 'sa-national-day',
    scope: 'country',
    countries: ['SA'],
    fixedDate: '09-23',
    theme: 'emerald',
    title: 'Happy Saudi National Day',
    subtitle: 'Warm wishes across Saudi Arabia from bookzora.online.',
  },
  {
    id: 'kw-national-day',
    scope: 'country',
    countries: ['KW'],
    fixedDate: '02-25',
    theme: 'emerald',
    title: 'Happy Kuwait National Day',
    subtitle: 'Warm wishes to everyone in Kuwait from bookzora.online.',
  },
  {
    id: 'om-national-day',
    scope: 'country',
    countries: ['OM'],
    fixedDate: '11-18',
    theme: 'crimson',
    title: 'Happy Oman National Day',
    subtitle: 'Warm wishes to everyone in Oman from bookzora.online.',
  },
  {
    id: 'us-independence-day',
    scope: 'country',
    countries: ['US'],
    fixedDate: '07-04',
    theme: 'royal',
    title: 'Happy 4th of July',
    subtitle: 'Wishing safe and happy travels across the USA from bookzora.online.',
  },
  {
    id: 'ca-canada-day',
    scope: 'country',
    countries: ['CA'],
    fixedDate: '07-01',
    theme: 'crimson',
    title: 'Happy Canada Day',
    subtitle: 'Warm wishes to travelers across Canada from bookzora.online.',
  },
  {
    id: 'fr-bastille-day',
    scope: 'country',
    countries: ['FR'],
    fixedDate: '07-14',
    theme: 'royal',
    title: 'Happy Bastille Day',
    subtitle: 'Warm wishes to travelers in France from bookzora.online.',
  },
  {
    id: 'de-unity-day',
    scope: 'country',
    countries: ['DE'],
    fixedDate: '10-03',
    theme: 'royal',
    title: 'Happy German Unity Day',
    subtitle: 'Warm wishes to travelers in Germany from bookzora.online.',
  },
  {
    id: 'au-australia-day',
    scope: 'country',
    countries: ['AU'],
    fixedDate: '01-26',
    theme: 'royal',
    title: 'Happy Australia Day',
    subtitle: 'Warm wishes to travelers across Australia from bookzora.online.',
  },

  // Major lunar / calendar festivals (approximate astronomical dates for 2027-2028)
  {
    id: 'lunar-new-year',
    scope: 'country',
    countries: ['CN', 'HK', 'TW', 'SG', 'KR', 'VN', 'MY'],
    dates: ['2027-02-06', '2028-01-26'],
    theme: 'crimson',
    title: 'Happy Lunar New Year',
    subtitle: 'Wishing prosperity, health, and joyful journeys ahead.',
  },
  {
    id: 'eid-ul-fitr',
    scope: 'country',
    countries: EID_COUNTRIES,
    dates: ['2027-03-10', '2028-02-27'],
    theme: 'emerald',
    title: 'Eid Mubarak',
    subtitle: 'Warm Eid wishes from bookzora.online — wishing you peaceful travels with loved ones.',
  },
  {
    id: 'holi',
    scope: 'country',
    countries: ['IN', 'NP'],
    dates: ['2027-03-22', '2028-03-11'],
    theme: 'saffron',
    title: 'Happy Holi',
    subtitle: 'Wishing you a joyful and colorful festival from bookzora.online.',
  },
  {
    id: 'eid-ul-adha',
    scope: 'country',
    countries: EID_COUNTRIES,
    dates: ['2027-05-17', '2028-05-05'],
    theme: 'emerald',
    title: 'Eid al-Adha Mubarak',
    subtitle: 'Warm wishes to you and your family from bookzora.online.',
  },
  {
    id: 'diwali',
    scope: 'country',
    countries: ['IN', 'NP', 'SG', 'MY', 'MU'],
    dates: ['2027-10-29', '2028-10-17'],
    theme: 'saffron',
    title: 'Happy Diwali',
    subtitle: 'Wishing you a bright festival of lights and safe journeys home.',
  },
];

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

export function getActiveFestival(
  countryCode: string | null | undefined,
  now: Date = new Date()
): ActiveFestival | null {
  const year = now.getFullYear();
  const monthDay = `${pad2(now.getMonth() + 1)}-${pad2(now.getDate())}`;
  const fullDate = `${year}-${monthDay}`;
  const cc = (countryCode ?? '').trim().toUpperCase();

  const matches = (event: FestivalEvent) =>
    event.fixedDate === monthDay || (event.dates?.includes(fullDate) ?? false);

  const countryMatch = cc
    ? FESTIVAL_EVENTS.find(
        (e) =>
          e.scope === 'country' &&
          matches(e) &&
          (e.countries?.includes(cc) ?? false)
      )
    : undefined;

  const globalMatch = FESTIVAL_EVENTS.find(
    (e) => e.scope === 'global' && matches(e)
  );

  // Show New Year's Day globally, otherwise prioritize the visitor's local festival.
  const picked =
    globalMatch?.id === 'new-year-day'
      ? globalMatch
      : countryMatch ?? globalMatch;

  if (!picked) return null;

  return {
    ...picked,
    dateKey: fullDate,
    resolvedTitle: picked.title.replace('{year}', String(year)),
  };
}
