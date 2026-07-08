// =============================================================================
// Regional splits (Americas / APAC / EMEA) per sector
// from each sector's Excel Summary sheet 'Regional Split' section (07-Jul-2026).
// Steel and Cement have no capacity data — pct_capacity = 0 for those two.
// =============================================================================

export interface RegionalBucket {
  plants:       number;
  capacity:     number;
  pct_plants:   number;
  pct_capacity: number;
}

export interface SectorRegional {
  total_plants:   number;
  total_capacity: number;
  regions: {
    Americas: RegionalBucket;
    APAC:     RegionalBucket;
    EMEA:     RegionalBucket;
  };
}

export const REGIONAL_SPLITS: Record<string, SectorRegional> = {
  "Solar": {
    total_plants: 89016,
    total_capacity: 3587770,
    regions: {
      Americas: { plants: 17715, capacity: 612558, pct_plants: 19.9, pct_capacity: 17.1 },
      APAC: { plants: 36990, capacity: 2065882, pct_plants: 41.6, pct_capacity: 57.6 },
      EMEA: { plants: 34311, capacity: 909330, pct_plants: 38.5, pct_capacity: 25.3 },
    },
  },
  "Wind — Onshore": {
    total_plants: 25487,
    total_capacity: 2428370,
    regions: {
      Americas: { plants: 3816, capacity: 377895, pct_plants: 15.0, pct_capacity: 15.6 },
      APAC: { plants: 11879, capacity: 1595946, pct_plants: 46.6, pct_capacity: 65.7 },
      EMEA: { plants: 9792, capacity: 454529, pct_plants: 38.4, pct_capacity: 18.7 },
    },
  },
  "Wind — Offshore": {
    total_plants: 1489,
    total_capacity: 1176264,
    regions: {
      Americas: { plants: 179, capacity: 302737, pct_plants: 12.0, pct_capacity: 25.7 },
      APAC: { plants: 739, capacity: 405514, pct_plants: 49.6, pct_capacity: 34.5 },
      EMEA: { plants: 571, capacity: 468013, pct_plants: 38.3, pct_capacity: 39.8 },
    },
  },
  "Hydropower": {
    total_plants: 6101,
    total_capacity: 2380594,
    regions: {
      Americas: { plants: 1269, capacity: 460167, pct_plants: 20.8, pct_capacity: 19.3 },
      APAC: { plants: 3025, capacity: 1511468, pct_plants: 49.6, pct_capacity: 63.5 },
      EMEA: { plants: 1807, capacity: 408959, pct_plants: 29.6, pct_capacity: 17.2 },
    },
  },
  "Nuclear": {
    total_plants: 927,
    total_capacity: 764998,
    regions: {
      Americas: { plants: 231, capacity: 143045, pct_plants: 24.9, pct_capacity: 18.7 },
      APAC: { plants: 326, capacity: 322569, pct_plants: 35.2, pct_capacity: 42.2 },
      EMEA: { plants: 370, capacity: 299384, pct_plants: 39.9, pct_capacity: 39.1 },
    },
  },
  "Coal": {
    total_plants: 7280,
    total_capacity: 2674503,
    regions: {
      Americas: { plants: 469, capacity: 207102, pct_plants: 6.4, pct_capacity: 7.7 },
      APAC: { plants: 5866, capacity: 2243127, pct_plants: 80.6, pct_capacity: 83.9 },
      EMEA: { plants: 945, capacity: 224274, pct_plants: 13.0, pct_capacity: 8.4 },
    },
  },
  "Oil & Gas Plants": {
    total_plants: 11758,
    total_capacity: 3220668,
    regions: {
      Americas: { plants: 3957, capacity: 1071523, pct_plants: 33.7, pct_capacity: 33.3 },
      APAC: { plants: 2909, capacity: 962726, pct_plants: 24.7, pct_capacity: 29.9 },
      EMEA: { plants: 4892, capacity: 1186419, pct_plants: 41.6, pct_capacity: 36.8 },
    },
  },
  "LNG Export": {
    total_plants: 284,
    total_capacity: 1488,
    regions: {
      Americas: { plants: 121, capacity: 693, pct_plants: 42.6, pct_capacity: 46.6 },
      APAC: { plants: 54, capacity: 197, pct_plants: 19.0, pct_capacity: 13.2 },
      EMEA: { plants: 109, capacity: 598, pct_plants: 38.4, pct_capacity: 40.2 },
    },
  },
  "LNG Import": {
    total_plants: 459,
    total_capacity: 1851,
    regions: {
      Americas: { plants: 57, capacity: 218, pct_plants: 12.4, pct_capacity: 11.8 },
      APAC: { plants: 273, capacity: 1133, pct_plants: 59.5, pct_capacity: 61.2 },
      EMEA: { plants: 129, capacity: 500, pct_plants: 28.1, pct_capacity: 27.0 },
    },
  },
  "Steel": {
    total_plants: 1149,
    total_capacity: 0,
    regions: {
      Americas: { plants: 143, capacity: 0, pct_plants: 12.4, pct_capacity: 0 },
      APAC: { plants: 678, capacity: 0, pct_plants: 59.0, pct_capacity: 0 },
      EMEA: { plants: 328, capacity: 0, pct_plants: 28.5, pct_capacity: 0 },
    },
  },
  "Ethylene": {
    total_plants: 337,
    total_capacity: 288567,
    regions: {
      Americas: { plants: 72, capacity: 66465, pct_plants: 21.4, pct_capacity: 23.0 },
      APAC: { plants: 141, capacity: 131432, pct_plants: 41.8, pct_capacity: 45.5 },
      EMEA: { plants: 124, capacity: 90670, pct_plants: 36.8, pct_capacity: 31.4 },
    },
  },
  "Data Centers": {
    total_plants: 3557,
    total_capacity: 122634668,
    regions: {
      Americas: { plants: 1485, capacity: 67048793, pct_plants: 41.7, pct_capacity: 54.7 },
      APAC: { plants: 1065, capacity: 27668405, pct_plants: 29.9, pct_capacity: 22.6 },
      EMEA: { plants: 1007, capacity: 27917470, pct_plants: 28.3, pct_capacity: 22.8 },
    },
  },
  "Cement": {
    total_plants: 2621,
    total_capacity: 0,
    regions: {
      Americas: { plants: 346, capacity: 0, pct_plants: 13.2, pct_capacity: 0 },
      APAC: { plants: 1489, capacity: 0, pct_plants: 56.8, pct_capacity: 0 },
      EMEA: { plants: 786, capacity: 0, pct_plants: 30.0, pct_capacity: 0 },
    },
  },
};
