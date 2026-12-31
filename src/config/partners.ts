export interface PartnerMeta {
  id: string;
  name: string;
  shortLabel: string;
  tagline: string;
  ctaLabel: string;
  url: string;
}

export const AFFILIATE_LINK_PROPS = {
  target: '_blank' as const,
  rel: 'nofollow sponsored noopener noreferrer',
};

export const PARTNERS = {
  flights: {
    aviasales: {
      id: 'aviasales',
      name: 'Aviasales',
      shortLabel: 'Aviasales',
      tagline: 'Compare low-cost & major airline fares',
      ctaLabel: 'Compare on Aviasales',
      url: 'https://tp.media/r?campaign_id=100&marker=831473&p=4114&trs=626806&u=https%3A%2F%2Faviasales.com',
    },
    kiwi: {
      id: 'kiwi',
      name: 'Kiwi.com',
      shortLabel: 'Kiwi.com',
      tagline: 'Flexible multi-carrier flight routes',
      ctaLabel: 'Search on Kiwi.com',
      url: 'https://kiwi.tpo.li/k7qFcaKL',
    },
  },
  activities: {
    klook: {
      id: 'klook',
      name: 'Klook',
      shortLabel: 'Klook',
      tagline: 'Tours, attraction tickets & airport transfers worldwide.',
      ctaLabel: 'Explore Klook',
      url: 'https://tp.media/r?campaign_id=137&marker=831473&p=4110&trs=626806&u=https%3A%2F%2Fklook.com',
    },
    kkday: {
      id: 'kkday',
      name: 'KKday',
      shortLabel: 'KKday',
      tagline: 'Curated local experiences, day trips & travel passes.',
      ctaLabel: 'Explore KKday',
      url: 'https://tp.media/r?campaign_id=633&marker=831473&p=9074&trs=626806&u=https%3A%2F%2Fkkday.com',
    },
  },
  storage: {
    radical: {
      id: 'radical',
      name: 'Radical Storage',
      shortLabel: 'Radical Storage',
      tagline: 'Drop off bags securely near airports, train stations, and city centers.',
      ctaLabel: 'Find Storage',
      url: 'https://tp.media/r?campaign_id=209&marker=831473&p=5867&trs=626806&u=https%3A%2F%2Fradicalstorage.com',
    },
  },
  claims: {
    airhelp: {
      id: 'airhelp',
      name: 'AirHelp',
      shortLabel: 'AirHelp',
      tagline: 'Check compensation eligibility for delayed or cancelled flights.',
      ctaLabel: 'Check with AirHelp',
      url: 'https://tp.media/r?campaign_id=120&marker=831473&p=9139&trs=626806&u=https%3A%2F%2Fairhelp.com',
    },
    compensair: {
      id: 'compensair',
      name: 'Compensair',
      shortLabel: 'Compensair',
      tagline: 'Claim passenger rights compensation with partner assistance.',
      ctaLabel: 'Check with Compensair',
      url: 'https://tp.media/r?campaign_id=86&marker=831473&p=4129&trs=626806&u=https%3A%2F%2Fcompensair.com',
    },
  },
} as const;

export const UPCOMING_HOTEL_PARTNERS = ['Booking.com', 'Trip.com', 'Agoda'] as const;
