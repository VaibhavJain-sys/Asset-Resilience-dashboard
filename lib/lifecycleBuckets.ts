// =============================================================================
// Lifecycle age buckets per sector — precomputed from each sector's Excel
// Summary sheet 'Age Buckets' table (updated 07-Jul-2026).
//
// Four buckets per sector:
//   - upcoming:      pipeline plants (announced / pre-construction / construction)
//   - young:         new operating plants, below first refurb window
//   - mature_ageing: operating plants between first refurb and useful life
//   - eol:           operating plants past useful life ('End-of-Life onset')
//
// Steel and Cement have no capacity data in the source workbook,
// so their pct_capacity fields are 0 — treat capacity view as unavailable there.
// =============================================================================

export interface LifecycleBucket {
  label:        string;
  plants:       number;
  capacity:     number;
  pct_plants:   number;
  pct_capacity: number;
}

export interface SectorLifecycle {
  upcoming:      LifecycleBucket;
  young:         LifecycleBucket;
  mature_ageing: LifecycleBucket;
  eol:           LifecycleBucket;
}

export const LIFECYCLE_BUCKET_ORDER = ['upcoming', 'young', 'mature_ageing', 'eol'] as const;
export type LifecycleBucketKey = typeof LIFECYCLE_BUCKET_ORDER[number];

export const LIFECYCLE_BUCKETS: Record<string, SectorLifecycle> = {
  "Solar": {
    upcoming:      { label: "Upcoming / Future", plants: 18651, capacity: 2398212.3999999724, pct_plants: 21.0, pct_capacity: 66.8 },
    young:      { label: "< 21 yrs (New)", plants: 70310, capacity: 1189194.8999999831, pct_plants: 79.0, pct_capacity: 33.1 },
    mature_ageing:      { label: ">= 21 & <23 yrs (Mature & Ageing)", plants: 49, capacity: 96.49999999999996, pct_plants: 0.1, pct_capacity: 0.0 },
    eol:      { label: ">= 23 yrs (Reaching EOL)", plants: 6, capacity: 265.7, pct_plants: 0.0, pct_capacity: 0.0 },
  },
  "Wind — Onshore": {
    upcoming:      { label: "Upcoming / Future", plants: 8964, capacity: 1454437.1999999934, pct_plants: 35.2, pct_capacity: 59.9 },
    young:      { label: "< 21 years (New)", plants: 15398, capacity: 945526.6000000017, pct_plants: 60.4, pct_capacity: 38.9 },
    mature_ageing:      { label: "21-23 years (Mature & Ageing)", plants: 401, capacity: 10912.799999999996, pct_plants: 1.6, pct_capacity: 0.4 },
    eol:      { label: ">=23 years (EOL)", plants: 724, capacity: 17493.0, pct_plants: 2.8, pct_capacity: 0.7 },
  },
  "Wind — Offshore": {
    upcoming:      { label: "Upcoming / Future", plants: 1122, capacity: 1084886.2, pct_plants: 75.4, pct_capacity: 92.2 },
    young:      { label: "< 21 yrs (New)", plants: 357, capacity: 90721.70000000001, pct_plants: 24.0, pct_capacity: 7.7 },
    mature_ageing:      { label: ">= 21 & < 23 yrs (Mature & Ageing)", plants: 3, capacity: 175.0, pct_plants: 0.2, pct_capacity: 0.0 },
    eol:      { label: ">= 23 yrs (Reaching EOL)", plants: 7, capacity: 481.0, pct_plants: 0.5, pct_capacity: 0.0 },
  },
  "Hydropower": {
    upcoming:      { label: "Upcoming / Future", plants: 1477, capacity: 1114464.0, pct_plants: 24.2, pct_capacity: 46.8 },
    young:      { label: "<51 years (New)", plants: 2586, capacity: 882786.0, pct_plants: 42.4, pct_capacity: 37.1 },
    mature_ageing:      { label: "51-70 years (Mature & Aging)", plants: 1149, capacity: 275241.0, pct_plants: 18.8, pct_capacity: 11.6 },
    eol:      { label: ">=70 years (EOL)", plants: 889, capacity: 108103.0, pct_plants: 14.6, pct_capacity: 4.5 },
  },
  "Nuclear": {
    upcoming:      { label: "Upcoming / Future", plants: 506, capacity: 363657.0, pct_plants: 54.6, pct_capacity: 47.5 },
    young:      { label: "< 31 years (New)", plants: 139, capacity: 136536.0, pct_plants: 15.0, pct_capacity: 17.8 },
    mature_ageing:      { label: "30-45 years (Mature & Ageing)", plants: 181, capacity: 180021.0, pct_plants: 19.5, pct_capacity: 23.5 },
    eol:      { label: ">= 45 years (EOL)", plants: 101, capacity: 84784.0, pct_plants: 10.9, pct_capacity: 11.1 },
  },
  "Coal": {
    upcoming:      { label: "Upcoming / Future", plants: 771, capacity: 475532.9999999963, pct_plants: 17.8, pct_capacity: 17.8 },
    young:      { label: "<31 years (New)", plants: 4830, capacity: 1751329.3000000007, pct_plants: 65.5, pct_capacity: 65.5 },
    mature_ageing:      { label: "30-44 years (Mature & Ageing)", plants: 783, capacity: 217498.40000000002, pct_plants: 8.1, pct_capacity: 8.1 },
    eol:      { label: ">=44 years (EOL)", plants: 896, capacity: 230142.4000000001, pct_plants: 8.6, pct_capacity: 8.6 },
  },
  "Oil & Gas Plants": {
    upcoming:      { label: "Upcoming / Future", plants: 2333, capacity: 1047057.8480000007, pct_plants: 32.5, pct_capacity: 32.5 },
    young:      { label: "< 31 yrs (New)", plants: 6867, capacity: 1764318.0899999982, pct_plants: 54.8, pct_capacity: 54.8 },
    mature_ageing:      { label: "30–45 yrs (Mature & ageing)", plants: 1183, capacity: 195991.79999999996, pct_plants: 6.1, pct_capacity: 6.1 },
    eol:      { label: ">= 45 yrs (Reaching EOL)", plants: 1375, capacity: 213300.30000000008, pct_plants: 6.6, pct_capacity: 6.6 },
  },
  "LNG Export": {
    upcoming:      { label: "Upcoming / Future", plants: 157, capacity: 991.9299999999995, pct_plants: 55.3, pct_capacity: 66.7 },
    young:      { label: ">=0 & <31 years (New)", plants: 113, capacity: 438.20000000000005, pct_plants: 39.8, pct_capacity: 29.5 },
    mature_ageing:      { label: ">=31 & <36 years (Mature & Ageing)", plants: 5, capacity: 14.7, pct_plants: 1.8, pct_capacity: 1.0 },
    eol:      { label: ">=36 years (Reaching EOL)", plants: 9, capacity: 42.88, pct_plants: 3.2, pct_capacity: 2.9 },
  },
  "LNG Import": {
    upcoming:      { label: "Upcoming / Future", plants: 212, capacity: 660.6100000000013, pct_plants: 46.2, pct_capacity: 35.7 },
    young:      { label: "≥0 & <31 years (New)", plants: 218, capacity: 928.4299999999998, pct_plants: 47.5, pct_capacity: 50.2 },
    mature_ageing:      { label: ">=31 & <36 years (Mature & Ageing)", plants: 3, capacity: 7.45, pct_plants: 0.7, pct_capacity: 0.4 },
    eol:      { label: ">=36 years (Reaching EOL)", plants: 26, capacity: 254.40000000000003, pct_plants: 5.7, pct_capacity: 13.7 },
  },
  "Steel": {
    upcoming:      { label: "Upcoming (Announced + Construction)", plants: 77, capacity: 0, pct_plants: 6.7, pct_capacity: 0 },
    young:      { label: "<36 yrs (New)", plants: 709, capacity: 0, pct_plants: 61.7, pct_capacity: 0 },
    mature_ageing:      { label: "35-45 yrs (Mature & Ageing)", plants: 186, capacity: 0, pct_plants: 16.2, pct_capacity: 0 },
    eol:      { label: ">=45 yrs (EOL)", plants: 177, capacity: 0, pct_plants: 15.4, pct_capacity: 0 },
  },
  "Ethylene": {
    upcoming:      { label: "Upcoming (announced / under construction)", plants: 45, capacity: 57020.0, pct_plants: 13.4, pct_capacity: 19.8 },
    young:      { label: "< 26 years (New)", plants: 170, capacity: 148937.0, pct_plants: 50.4, pct_capacity: 51.6 },
    mature_ageing:      { label: "25-50 years (Mature & Ageing)", plants: 75, capacity: 55653.0, pct_plants: 22.3, pct_capacity: 19.3 },
    eol:      { label: ">=50 years (EOL)", plants: 47, capacity: 26957.0, pct_plants: 13.9, pct_capacity: 9.3 },
  },
  "Data Centers": {
    upcoming:      { label: "Upcoming / Future", plants: 584, capacity: 42623400.0, pct_plants: 16.4, pct_capacity: 34.8 },
    young:      { label: "0 to <=12 yrs (young)", plants: 2400, capacity: 73514743.0, pct_plants: 67.5, pct_capacity: 59.9 },
    mature_ageing:      { label: ">12 to <18 yrs (Ageing & Mature)", plants: 344, capacity: 4390512.0, pct_plants: 9.7, pct_capacity: 3.6 },
    eol:      { label: ">=18 yrs (Reaching EOL)", plants: 229, capacity: 2106013.0, pct_plants: 6.4, pct_capacity: 1.7 },
  },
  "Cement": {
    upcoming:      { label: "Upcoming / Future", plants: 122, capacity: 0, pct_plants: 4.7, pct_capacity: 0 },
    young:      { label: "< 50 years (New)", plants: 1841, capacity: 0, pct_plants: 70.2, pct_capacity: 0 },
    mature_ageing:      { label: "50-70 years (Mature & Ageing)", plants: 309, capacity: 0, pct_plants: 11.8, pct_capacity: 0 },
    eol:      { label: ">=70 (EOL)", plants: 349, capacity: 0, pct_plants: 13.3, pct_capacity: 0 },
  },
};

export function totalPlants(sector: string): number {
  const l = LIFECYCLE_BUCKETS[sector];
  if (!l) return 0;
  return l.upcoming.plants + l.young.plants + l.mature_ageing.plants + l.eol.plants;
}

export function totalCapacity(sector: string): number {
  const l = LIFECYCLE_BUCKETS[sector];
  if (!l) return 0;
  return l.upcoming.capacity + l.young.capacity + l.mature_ageing.capacity + l.eol.capacity;
}
