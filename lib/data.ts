/**
 * Compatibility shim that exposes the legacy ALL_SECTORS shape from JSON-backed data.
 *
 * Chart components (LifecycleRow, ArchetypeBars, GeoRow) consume this file's
 * exports unchanged. The actual data lives in /data/sectors/*.json and is loaded
 * via lib/sectors.ts. To update numbers, update the JSON — never edit this file.
 */

import {
  SECTOR_DATA,
  LIVE_SECTOR_IDS,
  type Region as RegionImport,
  type SectorData,
} from "@/lib/sectors";

// -----------------------------------------------------------------------------
// Legacy type surface — kept identical to the previous lib/data.ts
// -----------------------------------------------------------------------------
export type Region = RegionImport;
export type ViewMode = "both" | "capacity" | "plants";

export interface SectorLifecycleRegion {
  plants:   { upcoming: number; new: number; mid: number; ageing: number };
  capacity: { upcoming: number; new: number; mid: number; ageing: number };
}

export interface SectorArchetypeRegion {
  plants:   { upcoming: number; newMature: number; ageing: number };
  capacity: { upcoming: number; newMature: number; ageing: number };
}

export interface LiveSector {
  name: string;
  live: true;
  flag: null;
  avgAge: number;
  refurbYears: number;
  region_lifecycle: Record<Region, SectorLifecycleRegion>;
  region_archetype: Record<Region, SectorArchetypeRegion>;
}

export interface DisabledSector {
  name: string;
  live: false;
  flag: string;
}

export type Sector = LiveSector | DisabledSector;

// -----------------------------------------------------------------------------
// Convert JSON-backed SectorData -> legacy LiveSector shape
// -----------------------------------------------------------------------------
function toLiveSector(s: SectorData): LiveSector {
  const region_lifecycle: Record<Region, SectorLifecycleRegion> = {
    APAC:     buildRegion(s, "APAC"),
    EMEA:     buildRegion(s, "EMEA"),
    Americas: buildRegion(s, "Americas"),
  };
  const region_archetype: Record<Region, SectorArchetypeRegion> = {
    APAC:     buildArchetype(s, "APAC"),
    EMEA:     buildArchetype(s, "EMEA"),
    Americas: buildArchetype(s, "Americas"),
  };
  return {
    name:        s.name,
    live:        true,
    flag:        null,
    avgAge:      s.deepDive.averageAge,
    refurbYears: s.lifecycle.refurbCycleYears,
    region_lifecycle,
    region_archetype,
  };
}

function buildRegion(s: SectorData, r: Region): SectorLifecycleRegion {
  const p = s.regions[r].plants;
  const c = s.regions[r].capacity;
  return {
    plants:   { upcoming: p.upcoming, new: p.new, mid: 0, ageing: p.ageing },
    capacity: { upcoming: c.upcoming, new: c.new, mid: 0, ageing: c.ageing },
  };
}

function buildArchetype(s: SectorData, r: Region): SectorArchetypeRegion {
  const p = s.regions[r].plants;
  const c = s.regions[r].capacity;
  return {
    plants:   { upcoming: p.upcoming, newMature: p.new, ageing: p.ageing },
    capacity: { upcoming: c.upcoming, newMature: c.new, ageing: c.ageing },
  };
}

// -----------------------------------------------------------------------------
// ALL_SECTORS — chart components still import this
// -----------------------------------------------------------------------------
const LIVE: LiveSector[] = LIVE_SECTOR_IDS.map((id) => toLiveSector(SECTOR_DATA[id]));

// All 13 sectors are now live (no Q3/Q4/2027 placeholders remaining).
const DISABLED: DisabledSector[] = [];

export const ALL_SECTORS: Sector[] = [...LIVE, ...DISABLED];

// -----------------------------------------------------------------------------
// Legacy helper functions — preserved unchanged signatures
// -----------------------------------------------------------------------------
export function sectorBuckets(
  sector: LiveSector,
  kind: "lifecycle" | "archetype",
  metric: "plants" | "capacity",
  selectedRegions: Set<Region>,
) {
  if (kind === "lifecycle") {
    const acc = { upcoming: 0, new: 0, mid: 0, ageing: 0 };
    for (const r of selectedRegions) {
      const rd = sector.region_lifecycle[r][metric];
      acc.upcoming += rd.upcoming;
      acc.new      += rd.new;
      acc.mid      += rd.mid;
      acc.ageing   += rd.ageing;
    }
    return acc;
  } else {
    const acc = { upcoming: 0, newMature: 0, ageing: 0 };
    for (const r of selectedRegions) {
      const rd = sector.region_archetype[r][metric];
      acc.upcoming  += rd.upcoming;
      acc.newMature += rd.newMature;
      acc.ageing    += rd.ageing;
    }
    return acc;
  }
}

export function sectorRegionSplit(
  sector: LiveSector,
  metric: "plants" | "capacity",
  selectedRegions: Set<Region>,
) {
  const result: Record<Region, number> = { APAC: 0, EMEA: 0, Americas: 0 };
  for (const r of selectedRegions) {
    const rl = sector.region_lifecycle[r][metric];
    result[r] = rl.upcoming + rl.new + rl.mid + rl.ageing;
  }
  return result;
}

export function formatNum(n: number, unit?: "k" | "GW" | "MW"): string {
  if (unit === "k") {
    return (n / 1000).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "k";
  }
  if (unit === "GW") {
    return (n / 1000).toLocaleString("en-US", { minimumFractionDigits: 0, maximumFractionDigits: 0 }) + " GW";
  }
  return n.toLocaleString("en-US");
}
