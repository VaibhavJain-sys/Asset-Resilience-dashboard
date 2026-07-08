// =============================================================================
// Lifecycle Archetypes & Actions Required — 5-bucket breakdown per sector.
//
// The 5 archetypes:
//   1. build_smart          → Upcoming (pipeline: announced/pre-con/construction)
//   2. proactive_resilience → Young half 1: operating, far from first refurb
//   3. resilient_refurb     → Young half 2: operating, approaching first refurb
//   4. selective_investment → Mature & Ageing (past first refurb, pre-EOL)
//   5. renew_decisively     → Nearing End-Of-Life (past useful-life boundary)
//
// Data source: each sector's Excel Summary sheet, sections '3. Age Buckets'
// (for Upcoming/M&A/EOL) and '5. Young deep-dive' or 'Distribution across asset
// lifecycle' (for the Proactive/Resilient split within Young).
//
// For 4 sectors (Solar, Wind Onshore/Offshore, Hydropower) capacity was only
// broken out for the 4-bucket structure — Proactive/Resilient capacity split
// was allocated proportionally by plant count. All other sectors have exact
// capacity from the workbook.
// =============================================================================

export interface ArchetypeBucket {
  plants:   number;
  capacity: number;
}

export interface SectorArchetypes {
  total_plants:          number;
  total_capacity:        number;
  build_smart:           ArchetypeBucket;  // Upcoming
  proactive_resilience:  ArchetypeBucket;  // Young, far from refurb
  resilient_refurb:      ArchetypeBucket;  // Young, approaching refurb
  selective_investment:  ArchetypeBucket;  // Mature & Ageing
  renew_decisively:      ArchetypeBucket;  // Nearing End-Of-Life
}

export const ARCHETYPE_ORDER = [
  'build_smart',
  'proactive_resilience',
  'resilient_refurb',
  'selective_investment',
  'renew_decisively',
] as const;

export type ArchetypeKey = typeof ARCHETYPE_ORDER[number];

// Palette — per user spec: greys/reds/mauves/indigos (NOT the Lifecycle Phase Mix palette).
export const ARCHETYPE_COLORS: Record<ArchetypeKey, string> = {
  build_smart:           '#737373',   // Bain A2 medium grey (upcoming/design phase)
  proactive_resilience:  '#EA9999',   // light pink (young, far from refurb)
  resilient_refurb:      '#8B0000',   // Bain Dark Red (young, approaching refurb)
  selective_investment:  '#A990B8',   // mauve (mature & ageing)
  renew_decisively:      '#6D5DAB',   // indigo (nearing EOL)
};

// Card metadata — icon lucide name + short label + definition text.
export const ARCHETYPE_CARDS: Record<ArchetypeKey, { label: string; icon: string; definition: string }> = {
  build_smart: {
    label:      'Build smart',
    icon:       'home',
    definition: 'Assets yet to become operational or enter commercial service — embed resilience in design phase.',
  },
  proactive_resilience: {
    label:      'Proactive resilience',
    icon:       'zap',
    definition: 'Operating assets years away from a major refurbishment opportunity — activate levers with clear payback and limited business disruption.',
  },
  resilient_refurb: {
    label:      'Resilient refurbishment',
    icon:       'wrench',
    definition: 'Operating assets approaching a major refurbishment opportunity — bundle substantial levers with the upcoming refurbishment window at marginal cost.',
  },
  selective_investment: {
    label:      'Selective investment',
    icon:       'target',
    definition: 'Operating assets beyond all major refurbishment cycles but before the EOL onset year — selectively target levers with rapid payback.',
  },
  renew_decisively: {
    label:      'Renew decisively',
    icon:       'refresh-cw',
    definition: 'Assets in the final stage of useful life, approaching retirement — renew with resilience or decommission based on future value.',
  },
};

export const LIFECYCLE_ARCHETYPES: Record<string, SectorArchetypes> = {
  "Solar": {
    total_plants:          89016,
    total_capacity:        3587769.4999999558,
    build_smart:           { plants: 18651, capacity: 2398212.3999999724 },
    proactive_resilience:  { plants: 55377, capacity: 936624.18 },
    resilient_refurb:      { plants: 14933, capacity: 252570.72 },
    selective_investment:  { plants: 49, capacity: 96.49999999999996 },
    renew_decisively:      { plants: 6, capacity: 265.7 },
  },
  "Wind — Onshore": {
    total_plants:          25487,
    total_capacity:        2428369.599999995,
    build_smart:           { plants: 8964, capacity: 1454437.1999999934 },
    proactive_resilience:  { plants: 12772, capacity: 784274.95 },
    resilient_refurb:      { plants: 2626, capacity: 161251.65 },
    selective_investment:  { plants: 401, capacity: 10912.799999999996 },
    renew_decisively:      { plants: 724, capacity: 17493.0 },
  },
  "Wind — Offshore": {
    total_plants:          1489,
    total_capacity:        1176263.9,
    build_smart:           { plants: 1122, capacity: 1084886.2 },
    proactive_resilience:  { plants: 321, capacity: 81573.29 },
    resilient_refurb:      { plants: 36, capacity: 9148.41 },
    selective_investment:  { plants: 3, capacity: 175.0 },
    renew_decisively:      { plants: 7, capacity: 481.0 },
  },
  "Hydropower": {
    total_plants:          6101,
    total_capacity:        2380594.0,
    build_smart:           { plants: 1477, capacity: 1114464.0 },
    proactive_resilience:  { plants: 2418, capacity: 825435.63 },
    resilient_refurb:      { plants: 168, capacity: 57350.37 },
    selective_investment:  { plants: 1149, capacity: 275241.0 },
    renew_decisively:      { plants: 889, capacity: 108103.0 },
  },
  "Nuclear": {
    total_plants:          927,
    total_capacity:        764998.0,
    build_smart:           { plants: 506, capacity: 363657.0 },
    proactive_resilience:  { plants: 133, capacity: 130800 },
    resilient_refurb:      { plants: 6, capacity: 5736 },
    selective_investment:  { plants: 181, capacity: 180021.0 },
    renew_decisively:      { plants: 101, capacity: 84784.0 },
  },
  "Coal": {
    total_plants:          7280,
    total_capacity:        2674503.099999997,
    build_smart:           { plants: 771, capacity: 475532.9999999963 },
    proactive_resilience:  { plants: 4677, capacity: 1706034.6000000008 },
    resilient_refurb:      { plants: 153, capacity: 45294.700000000004 },
    selective_investment:  { plants: 783, capacity: 217498.40000000002 },
    renew_decisively:      { plants: 896, capacity: 230142.4000000001 },
  },
  "Oil & Gas Plants": {
    total_plants:          11758,
    total_capacity:        3220668.0379999992,
    build_smart:           { plants: 2333, capacity: 1047057.8480000007 },
    proactive_resilience:  { plants: 6608, capacity: 1710736.3899999978 },
    resilient_refurb:      { plants: 259, capacity: 53581.700000000004 },
    selective_investment:  { plants: 1183, capacity: 195991.79999999996 },
    renew_decisively:      { plants: 1375, capacity: 213300.30000000008 },
  },
  "LNG Export": {
    total_plants:          284,
    total_capacity:        1487.7099999999998,
    build_smart:           { plants: 157, capacity: 991.9299999999995 },
    proactive_resilience:  { plants: 112, capacity: 428.6 },
    resilient_refurb:      { plants: 1, capacity: 0 },
    selective_investment:  { plants: 5, capacity: 14.7 },
    renew_decisively:      { plants: 9, capacity: 42.88 },
  },
  "LNG Import": {
    total_plants:          459,
    total_capacity:        1850.8900000000012,
    build_smart:           { plants: 212, capacity: 660.6100000000013 },
    proactive_resilience:  { plants: 211, capacity: 857.93 },
    resilient_refurb:      { plants: 7, capacity: 0 },
    selective_investment:  { plants: 3, capacity: 7.45 },
    renew_decisively:      { plants: 26, capacity: 254.40000000000003 },
  },
  "Steel": {
    total_plants:          1149,
    total_capacity:        0,
    build_smart:           { plants: 77, capacity: 0 },
    proactive_resilience:  { plants: 692, capacity: 824893 },
    resilient_refurb:      { plants: 17, capacity: 24538 },
    selective_investment:  { plants: 186, capacity: 0 },
    renew_decisively:      { plants: 177, capacity: 0 },
  },
  "Ethylene": {
    total_plants:          337,
    total_capacity:        288567.0,
    build_smart:           { plants: 45, capacity: 57020.0 },
    proactive_resilience:  { plants: 163, capacity: 143822 },
    resilient_refurb:      { plants: 7, capacity: 5115 },
    selective_investment:  { plants: 75, capacity: 55653.0 },
    renew_decisively:      { plants: 47, capacity: 26957.0 },
  },
  "Data Centers": {
    total_plants:          3557,
    total_capacity:        122634668.0,
    build_smart:           { plants: 584, capacity: 42623400.0 },
    proactive_resilience:  { plants: 2170, capacity: 69618429 },
    resilient_refurb:      { plants: 230, capacity: 3896314 },
    selective_investment:  { plants: 344, capacity: 4390512.0 },
    renew_decisively:      { plants: 229, capacity: 2106013.0 },
  },
  "Cement": {
    total_plants:          2621,
    total_capacity:        0,
    build_smart:           { plants: 122, capacity: 0 },
    proactive_resilience:  { plants: 1768, capacity: 3041.7464899999973 },
    resilient_refurb:      { plants: 73, capacity: 116.97935 },
    selective_investment:  { plants: 309, capacity: 0 },
    renew_decisively:      { plants: 349, capacity: 0 },
  },
};
