// =============================================================================
// Asset lifecycle metadata per sector — refurb cycle / useful life / EOL onset.
// Source: authoritative Bain 'Asset lifecycle database' reference slide.
//
// Note: some values differ from the Refurbishment timeline sheet 'Assumptions'
// blocks. When they conflict, THIS FILE wins — the slide is the source of truth,
// and the age-bucket boundaries in the Excel Summary sheets match these values.
// =============================================================================

export interface LifecycleMetadata {
  refurb_cycle: number;   // years per refurb window
  useful_life:  number;   // years until full decommission
  eol_onset:    number;   // year when 'EOL' bucket begins
}

export const LIFECYCLE_METADATA: Record<string, LifecycleMetadata> = {
  "Solar": { refurb_cycle: 10, useful_life: 25, eol_onset: 23 },
  "Wind — Onshore": { refurb_cycle: 10, useful_life: 25, eol_onset: 23 },
  "Wind — Offshore": { refurb_cycle: 10, useful_life: 25, eol_onset: 23 },
  "Hydropower": { refurb_cycle: 25, useful_life: 80, eol_onset: 70 },
  "Nuclear": { refurb_cycle: 30, useful_life: 50, eol_onset: 45 },
  "Coal": { refurb_cycle: 30, useful_life: 49, eol_onset: 44 },
  "Oil & Gas Plants": { refurb_cycle: 30, useful_life: 50, eol_onset: 45 },
  "LNG Export": { refurb_cycle: 30, useful_life: 40, eol_onset: 36 },
  "LNG Import": { refurb_cycle: 30, useful_life: 40, eol_onset: 36 },
  "Steel": { refurb_cycle: 35, useful_life: 50, eol_onset: 45 },
  "Ethylene": { refurb_cycle: 30, useful_life: 55, eol_onset: 50 },
  "Data Centers": { refurb_cycle: 12, useful_life: 20, eol_onset: 18 },
  "Cement": { refurb_cycle: 25, useful_life: 80, eol_onset: 70 },
};
