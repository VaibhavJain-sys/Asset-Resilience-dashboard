// =============================================================================
// Refurbishment counts per sector — precomputed from each sector's Excel
// workbook ("Refurbishment timeline" / "Refurb analysis" sheet, Section 3 for
// the 10-year window 2026-2036, Section 5 for the 5-year window 2026-2031).
//
// Numbers are DISTINCT-PLANT counts (a plant due to refurb multiple times in
// the window is counted once). The pipeline value is identical across both
// windows because the upcoming pipeline isn't time-bound to a refurb cycle.
//
// SOLAR NOTE: Solar's workbook no longer includes precomputed addressable
// tables. Solar refurb counts are computed inline using the same methodology
// as the other sectors: for each operating plant with a start year, refurb
// events fire at start+cycle, start+2×cycle, ... while age ≤ useful life
// (10-yr cycle, 25-yr life). A plant is "in refurb window" if any event
// falls in [2026, 2036] (10yr) or [2026, 2031] (5yr).
//
// Used by `AddressableFleetChart` to compute the stacked bar segments and
// sort order. The chart's 5yr/10yr toggle just switches which `refurb_*`
// field is read.
// =============================================================================

export interface RefurbCounts {
  refurb_10yr: number;  // # distinct plants due for refurb at least once in 2026-2036
  refurb_5yr:  number;  // # distinct plants due for refurb at least once in 2026-2031
  pipeline:    number;  // # plants in upcoming pipeline (same for both windows)
  total:       number;  // # plants total in scope
}

export const REFURB_COUNTS: Record<string, RefurbCounts> = {
  "Solar":            { refurb_10yr: 70310, refurb_5yr: 34656, pipeline: 18651, total: 89016 },
  "Wind — Onshore":   { refurb_10yr: 15398, refurb_5yr:  8764, pipeline:  8964, total: 25487 },
  "Wind — Offshore":  { refurb_10yr:   357, refurb_5yr:   204, pipeline:  1122, total:  1489 },
  "Hydropower":       { refurb_10yr:   778, refurb_5yr:   321, pipeline:  1477, total:  6101 },
  "Nuclear":          { refurb_10yr:    40, refurb_5yr:    21, pipeline:   506, total:   927 },
  "Coal":             { refurb_10yr:  1186, refurb_5yr:   471, pipeline:   771, total:  7280 },
  "Oil & Gas Plants": { refurb_10yr:  2491, refurb_5yr:  1182, pipeline:  2333, total: 11758 },
  "LNG Export":       { refurb_10yr:    22, refurb_5yr:     8, pipeline:   157, total:   284 },
  "LNG Import":       { refurb_10yr:    30, refurb_5yr:    12, pipeline:   212, total:   459 },
  "Steel":            { refurb_10yr:   171, refurb_5yr:    74, pipeline:    77, total:  1149 },
  "Ethylene":         { refurb_10yr:    86, refurb_5yr:    18, pipeline:    45, total:   337 },
  "Data Centers":     { refurb_10yr:  2190, refurb_5yr:   937, pipeline:   584, total:  3557 },
  "Cement":           { refurb_10yr:   771, refurb_5yr:   288, pipeline:   122, total:  2621 },
};

export type RefurbWindow = "5yr" | "10yr";
