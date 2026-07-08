// =============================================================================
// Physical risk layer — WWF Biodiversity Risk Filter scape scores.
// 1–5 scale per hazard, composite = MEAN OF TOP 3 HAZARDS per sector.
// (Earlier methodology used mean of all 7; updated to top-3 so the composite
// captures dominant exposure instead of being diluted by weak hazards.)
// Joined to the asset-resilience lifecycle dataset by sector display name.
// =============================================================================

export const HAZARDS = ["Water", "Drought", "Flood", "Landslide", "Wildfire", "Cyclone", "Heat"] as const;
export type Hazard = (typeof HAZARDS)[number];

export const HAZ_LABEL: Record<Hazard, string> = {
  Water: "Water",
  Drought: "Drought",
  Flood: "Flood",
  Landslide: "Landslide",
  Wildfire: "Wildfire",
  Cyclone: "Cyclone",
  Heat: "Ext. heat",
};

export const METRICS = ["Composite", ...HAZARDS] as const;
export type Metric = (typeof METRICS)[number];

export interface PhysicalRiskRow {
  sector: string;          // matches a sector display name in SECTOR_CONFIGS
  composite: number;
  Water: number;
  Drought: number;
  Flood: number;
  Landslide: number;
  Wildfire: number;
  Cyclone: number;
  Heat: number;
  region: { APAC: number; EMEA: number; Americas: number };
  // Lifecycle fields are duplicated here for the cross-sector visuals that need
  // both risk + lifecycle in one place (the matrix and lifecycle overlay).
  plants: number;
  avgAge: number;
  refurb: number;
  up: number;    // % upcoming
  new: number;   // % new
  age: number;   // % ageing
}

export const PHYSICAL_RISK_DATA: PhysicalRiskRow[] = [
  // NOTE: composite + all 7 hazard values per user's authoritative WWF data.
  // Composite is the MEAN OF THE TOP 3 HAZARDS for each sector (updated from
  // the previous "mean of all 7" methodology — captures the dominant risk
  // exposure rather than averaging weak hazards into a flat score).
  // The 7 individual hazard values are unchanged.
  // Regional sub-scores (APAC/EMEA/Americas) remain from the prototype — no
  // per-region data provided yet.
  { sector: "Solar",            composite: 3.21, Water: 2.95, Drought: 2.20, Flood: 3.70, Landslide: 2.38, Wildfire: 2.80, Cyclone: 2.86, Heat: 2.98, region: { APAC: 2.71, EMEA: 2.73, Americas: 2.65 }, plants: 93770, avgAge: 6.6,  refurb: 10, up: 20, new: 62, age: 18 },
  { sector: "Wind — Onshore",   composite: 2.96, Water: 2.95, Drought: 1.90, Flood: 2.80, Landslide: 2.38, Wildfire: 2.84, Cyclone: 3.10, Heat: 2.44, region: { APAC: 2.61, EMEA: 2.29, Americas: 2.60 }, plants: 25487, avgAge: 10.5, refurb: 10, up: 35, new: 31, age: 34 },
  { sector: "Wind — Offshore",  composite: 3.19, Water: 2.05, Drought: 1.00, Flood: 2.95, Landslide: 2.20, Wildfire: 2.50, Cyclone: 3.88, Heat: 2.74, region: { APAC: 3.89, EMEA: 3.48, Americas: 4.00 }, plants: 1489,  avgAge: 7.3,  refurb: 10, up: 75, new: 18, age: 6  },
  { sector: "Hydropower",       composite: 3.22, Water: 2.32, Drought: 2.20, Flood: 3.52, Landslide: 2.86, Wildfire: 2.50, Cyclone: 3.28, Heat: 2.20, region: { APAC: 2.65, EMEA: 2.58, Americas: 2.48 }, plants: 6101,  avgAge: 44.6, refurb: 25, up: 24, new: 26, age: 50 },
  { sector: "Nuclear",          composite: 3.43, Water: 2.53, Drought: 1.48, Flood: 3.80, Landslide: 2.20, Wildfire: 2.62, Cyclone: 3.44, Heat: 3.04, region: { APAC: 2.91, EMEA: 2.40, Americas: 2.62 }, plants: 927,   avgAge: 33.1, refurb: 30, up: 55, new: 15, age: 31 },
  { sector: "Coal",             composite: 3.73, Water: 3.07, Drought: 2.32, Flood: 4.22, Landslide: 2.20, Wildfire: 2.62, Cyclone: 3.64, Heat: 3.34, region: { APAC: 2.89, EMEA: 2.30, Americas: 2.52 }, plants: 7280,  avgAge: 22.7, refurb: 30, up: 11, new: 65, age: 24 },
  { sector: "Oil & Gas Plants", composite: 3.31, Water: 2.93, Drought: 1.84, Flood: 3.44, Landslide: 1.90, Wildfire: 2.78, Cyclone: 3.44, Heat: 3.04, region: { APAC: 2.89, EMEA: 2.77, Americas: 2.71 }, plants: 11758, avgAge: 23.7, refurb: 30, up: 20, new: 57, age: 23 },
  { sector: "LNG Export",       composite: 3.93, Water: 1.90, Drought: 1.30, Flood: 4.46, Landslide: 1.90, Wildfire: 2.94, Cyclone: 4.16, Heat: 3.16, region: { APAC: 2.87, EMEA: 2.68, Americas: 2.87 }, plants: 284,   avgAge: 15.4, refurb: 30, up: 55, new: 39, age: 5  },
  { sector: "LNG Import",       composite: 3.83, Water: 2.05, Drought: 1.30, Flood: 4.16, Landslide: 2.20, Wildfire: 2.64, Cyclone: 4.16, Heat: 3.16, region: { APAC: 3.16, EMEA: 2.47, Americas: 2.87 }, plants: 459,   avgAge: 14.4, refurb: 30, up: 46, new: 46, age: 7  },
  { sector: "Steel",            composite: 3.27, Water: 3.01, Drought: 1.84, Flood: 3.32, Landslide: 1.90, Wildfire: 2.50, Cyclone: 3.28, Heat: 3.22, region: { APAC: 2.88, EMEA: 2.65, Americas: 2.80 }, plants: 1149,  avgAge: 36.2, refurb: 35, up: 7,  new: 61, age: 32 },
  { sector: "Cement",           composite: 3.47, Water: 3.16, Drought: 2.08, Flood: 3.56, Landslide: 2.20, Wildfire: 2.50, Cyclone: 3.44, Heat: 3.40, region: { APAC: 2.79, EMEA: 2.76, Americas: 2.76 }, plants: 2621,  avgAge: 36.1, refurb: 25, up: 5,  new: 52, age: 43 },
  { sector: "Ethylene",         composite: 3.62, Water: 3.07, Drought: 1.96, Flood: 4.22, Landslide: 1.90, Wildfire: 2.94, Cyclone: 3.56, Heat: 2.62, region: { APAC: 2.81, EMEA: 2.60, Americas: 2.72 }, plants: 337,   avgAge: 26.5, refurb: 25, up: 13, new: 49, age: 38 },
  { sector: "Data Centers",     composite: 3.07, Water: 2.95, Drought: 1.54, Flood: 2.86, Landslide: 1.90, Wildfire: 2.20, Cyclone: 2.86, Heat: 3.40, region: { APAC: 2.86, EMEA: 2.32, Americas: 2.63 }, plants: 3557,  avgAge: 8.1,  refurb: 12, up: 16, new: 64, age: 19 },
];

export const BY_SECTOR: Record<string, PhysicalRiskRow> = Object.fromEntries(
  PHYSICAL_RISK_DATA.map((d) => [d.sector, d])
);

/** Look up a sector's row by display name. Returns null if not in the dataset. */
export function getPhysicalRisk(sector: string): PhysicalRiskRow | null {
  return BY_SECTOR[sector] ?? null;
}

// -----------------------------------------------------------------------------
// Heat color scale — interpolated between 5 stops on the 1..5 risk scale.
// -----------------------------------------------------------------------------
export function riskColor(v: number | null | undefined): string {
  if (v == null || Number.isNaN(v)) return "#F3F4F6";
  const t = Math.max(0, Math.min(1, (v - 1) / 4));
  const stops: number[][] = [
    [251, 239, 224],
    [244, 201, 160],
    [230, 140, 100],
    [204, 30, 30],
    [139, 0, 0],
  ];
  const seg = t * (stops.length - 1);
  const i = Math.min(stops.length - 2, Math.floor(seg));
  const f = seg - i;
  const c = stops[i].map((a, k) => Math.round(a + (stops[i + 1][k] - a) * f));
  return `rgb(${c[0]},${c[1]},${c[2]})`;
}

/** Pick black or white text depending on background luminance. */
export function textOn(bg: string): string {
  const m = bg.match(/\d+/g);
  if (!m) return "#1F2937";
  const lum = 0.299 * Number(m[0]) + 0.587 * Number(m[1]) + 0.114 * Number(m[2]);
  return lum < 140 ? "#FFFFFF" : "#1F2937";
}

// Exposure-matrix band colors — 5-band system (Very Low / Low / Medium /
// High / Very High) matching the Bain physical-risk reference slide.
// Each band covers a 0.8-wide score range on the 1–5 WWF scale.
export interface RiskBand {
  label: string;
  range: [number, number];
  color: string;
}

export const RISK_BANDS: RiskBand[] = [
  { label: "Very Low",  range: [1.0, 1.8], color: "#E0EEDA" }, // very pale green
  { label: "Low",       range: [1.8, 2.6], color: "#B6D7AE" }, // pastel green
  { label: "Medium",    range: [2.6, 3.4], color: "#FBEFC9" }, // pale cream
  { label: "High",      range: [3.4, 4.2], color: "#FAD3D3" }, // pale pink
  { label: "Very High", range: [4.2, 5.0], color: "#F0AEAE" }, // rose
];

// Legacy 3-band aliases kept for backwards-compatibility (unused by current
// ExposureMatrix, which uses RISK_BANDS directly). Safe to remove later.
export const BAND_COLORS = {
  high: RISK_BANDS[4].color,
  med:  RISK_BANDS[2].color,
  low:  RISK_BANDS[1].color,
} as const;

export const MATRIX_DOT_COLOR = "#1F3864";

// Hazard color codes (used by sector-deepdive hazard breakdown legend if needed)
export const HAZARD_COLORS: Record<Metric, string> = {
  Composite: "#CC0000",
  Water:     "#1F4E79",
  Drought:   "#BF8F00",
  Flood:     "#5B9BD5",
  Landslide: "#9CA3AF",
  Wildfire:  "#C0651A",
  Cyclone:   "#111827",
  Heat:      "#E8A33D",
};
