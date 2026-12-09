export interface StatEntry {
  key: string;
  label: string;
  count: number;
  pct: number;
}

export interface CommunityJourneyStats {
  restaurantId: string;
  visitorCount: number;
  findEase: StatEntry[];
  orderRating: StatEntry[];
  topOrderTags: string[];
  topDishes: { name: string; count: number }[];
  waitDuration: StatEntry[];
  topTasteTags: { tag: string; count: number }[];
  topAmbienceTags: string[];
  wouldReturn: StatEntry[];
  valueRating: StatEntry[];
}

const stats: CommunityJourneyStats[] = [
  {
    restaurantId: 'jkt20', // Loewy
    visitorCount: 104,
    findEase: [
      { key: 'easy', label: 'Sangat Gampang', count: 72, pct: 69 },
      { key: 'okay', label: 'Lumayan',         count: 24, pct: 23 },
      { key: 'hard', label: 'Agak Susah',      count: 8,  pct: 8  },
    ],
    orderRating: [
      { key: 'easy',      label: 'Super Gampang!', count: 61, pct: 59 },
      { key: 'okay',      label: 'Lumayan',         count: 28, pct: 27 },
      { key: 'difficult', label: 'Agak Ribet',      count: 11, pct: 11 },
      { key: 'hard',      label: 'Ribet Banget',    count: 4,  pct: 4  },
    ],
    topOrderTags: [
      'Menu mudah dipahami',
      'Staf sangat helpful',
      'Bisa pesan sendiri',
      'Pemesanan via app',
    ],
    topDishes: [
      { name: 'Beef Tenderloin',    count: 67 },
      { name: 'Pasta Aglio Olio',   count: 52 },
      { name: 'Crème Brûlée',       count: 38 },
    ],
    waitDuration: [
      { key: 'under-10', label: '< 10 menit',     count: 45, pct: 43 },
      { key: '10-20',    label: '10–20 menit',     count: 42, pct: 40 },
      { key: '20-30',    label: '20–30 menit',     count: 13, pct: 13 },
      { key: 'over-30',  label: '> 30 menit',      count: 4,  pct: 4  },
    ],
    topTasteTags: [
      { tag: 'savory',  count: 87 },
      { tag: 'crispy',  count: 74 },
      { tag: 'rich',    count: 61 },
      { tag: 'creamy',  count: 55 },
      { tag: 'umami',   count: 38 },
      { tag: 'fresh',   count: 33 },
    ],
    topAmbienceTags: ['cozy', 'nyaman', 'romantis', 'bersih', 'tenang'],
    wouldReturn: [
      { key: 'definitely',    label: 'Pasti Balik!',       count: 78, pct: 75 },
      { key: 'maybe',         label: 'Mungkin',            count: 20, pct: 19 },
      { key: 'probably-not',  label: 'Kayaknya Enggak',    count: 6,  pct: 6  },
    ],
    valueRating: [
      { key: 'worth-it',    label: 'Banget Worth It!', count: 54, pct: 52 },
      { key: 'good-value',  label: 'Lumayan Sepadan',  count: 36, pct: 35 },
      { key: 'expensive',   label: 'Agak Mahal',       count: 10, pct: 10 },
      { key: 'not-worth',   label: 'Kurang Worth It',  count: 4,  pct: 3  },
    ],
  },
];

const statsMap = new Map(stats.map(s => [s.restaurantId, s]));

export function getCommunityJourneyStats(restaurantId: string): CommunityJourneyStats | null {
  return statsMap.get(restaurantId) ?? null;
}
