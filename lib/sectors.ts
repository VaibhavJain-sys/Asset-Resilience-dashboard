/**
 * Single source of truth for all sector data.
 *
 * Every JSON file in /data/sectors/ is imported here. All chart components —
 * macro AND deep-dive — read from these JSON files via the helpers below.
 * No chart component should hardcode percentages. Update the Excel, re-run
 * the converter (scripts/excel_to_json.py), drop in the new JSON.
 *
 * To add a new sector:
 *   1. Run: python scripts/excel_to_json.py <new_sector.xlsx> data/sectors/<id>.json
 *   2. Add an import and entry below.
 *   3. That's it. No chart component needs to change.
 */

import solarJson from "@/data/sectors/solar.json";
import hydropowerJson from "@/data/sectors/hydropower.json";
import windOnshoreJson from "@/data/sectors/wind_onshore.json";
import windOffshoreJson from "@/data/sectors/wind_offshore.json";
import nuclearJson from "@/data/sectors/nuclear.json";
import coalJson from "@/data/sectors/coal.json";
import ogPlantsJson from "@/data/sectors/og_plants.json";
import steelJson from "@/data/sectors/steel.json";
import cementJson from "@/data/sectors/cement.json";
import ethyleneJson from "@/data/sectors/ethylene.json";
import lngExportJson from "@/data/sectors/lng_export.json";
import lngImportJson from "@/data/sectors/lng_import.json";
import dataCentersJson from "@/data/sectors/data_centers.json";

// -----------------------------------------------------------------------------
// Types matching the canonical JSON schema
// -----------------------------------------------------------------------------
export type Region = "APAC" | "EMEA" | "Americas";
export type BucketId = "upcoming" | "new" | "ageing";
export type Metric = "plants" | "capacity";

export interface BucketDef {
  id: BucketId;
  label: string;
  color: string;
  threshold?: string;
}

export interface RegionBuckets {
  plants:   Record<BucketId, number>;
  capacity: Record<BucketId, number>;
}

export interface SectorData {
  id: string;
  name: string;
  metricLabels: { plants: string; capacity: string };
  lifecycle: {
    buckets: BucketDef[];
    thresholdYears: number;
    refurbCycleYears: number;
    usefulLifeYears: number;
  };
  regions: Record<Region, RegionBuckets>;
  totals: { plants: number; capacity: number };
  deepDive: { averageAge: number };
}

// -----------------------------------------------------------------------------
// Registry — add new sectors here
// -----------------------------------------------------------------------------
export const SECTOR_DATA: Record<string, SectorData> = {
  solar:         solarJson         as SectorData,
  hydropower:    hydropowerJson    as SectorData,
  wind_onshore:  windOnshoreJson   as SectorData,
  wind_offshore: windOffshoreJson  as SectorData,
  nuclear:       nuclearJson       as SectorData,
  coal:          coalJson          as SectorData,
  og_plants:     ogPlantsJson      as SectorData,
  steel:         steelJson         as SectorData,
  cement:        cementJson        as SectorData,
  ethylene:      ethyleneJson      as SectorData,
  lng_export:    lngExportJson     as SectorData,
  lng_import:    lngImportJson     as SectorData,
  data_centers:  dataCentersJson   as SectorData,
};

// Order shown in the cross-sector grid. Largest/most central first.
export const LIVE_SECTOR_IDS = [
  "solar",
  "wind_onshore",
  "wind_offshore",
  "hydropower",
  "nuclear",
  "coal",
  "og_plants",
  "lng_export",
  "lng_import",
  "steel",
  "cement",
  "ethylene",
  "data_centers",
] as const;

// -----------------------------------------------------------------------------
// Derivation helpers — every chart consumes data through one of these.
// -----------------------------------------------------------------------------
const ALL_REGIONS: Region[] = ["APAC", "EMEA", "Americas"];

/** Sum a sector's buckets across the chosen regions for one metric. */
export function sectorBucketTotals(
  sector: SectorData,
  metric: Metric,
  selectedRegions: Set<Region> = new Set(ALL_REGIONS),
): Record<BucketId, number> {
  const acc: Record<BucketId, number> = { upcoming: 0, new: 0, ageing: 0 };
  for (const r of ALL_REGIONS) {
    if (!selectedRegions.has(r)) continue;
    const rd = sector.regions[r][metric];
    acc.upcoming += rd.upcoming;
    acc.new      += rd.new;
    acc.ageing   += rd.ageing;
  }
  return acc;
}

/** Get the regional split totals (e.g. APAC: 40917 plants, EMEA: ..., Americas: ...). */
export function sectorRegionTotals(
  sector: SectorData,
  metric: Metric,
  selectedRegions: Set<Region> = new Set(ALL_REGIONS),
): Record<Region, number> {
  const out: Record<Region, number> = { APAC: 0, EMEA: 0, Americas: 0 };
  for (const r of ALL_REGIONS) {
    if (!selectedRegions.has(r)) continue;
    const rd = sector.regions[r][metric];
    out[r] = rd.upcoming + rd.new + rd.ageing;
  }
  return out;
}

/** Bucket totals for one specific region (for region × bucket cross-tabs). */
export function regionBucketTotals(
  sector: SectorData,
  region: Region,
  metric: Metric,
): Record<BucketId, number> {
  return { ...sector.regions[region][metric] };
}

/** Convert bucket counts to whole-number percentages (sum may differ from 100 by ±1 due to rounding). */
export function toPercents(buckets: Record<BucketId, number>): Record<BucketId, number> {
  const total = buckets.upcoming + buckets.new + buckets.ageing;
  if (total === 0) return { upcoming: 0, new: 0, ageing: 0 };
  return {
    upcoming: Math.round((buckets.upcoming / total) * 100),
    new:      Math.round((buckets.new      / total) * 100),
    ageing:   Math.round((buckets.ageing   / total) * 100),
  };
}

/** Format total for display: plants with comma separator, capacity in GW. */
export function formatTotal(value: number, metric: Metric, sector: SectorData): string {
  if (metric === "plants") {
    return value >= 1000
      ? (value / 1000).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "k"
      : value.toString();
  }
  // capacity stored in source unit (MW for power sectors). Display as GW.
  return Math.round(value / 1000).toLocaleString("en-US") + " GW";
}

/** Addressable fleet share (refurb window + upcoming pipeline) as percentages of total plants. */
export function addressableShare(sector: SectorData): { refurbPct: number; pipelinePct: number } {
  const p = sectorBucketTotals(sector, "plants");
  const total = p.upcoming + p.new + p.ageing;
  if (total === 0) return { refurbPct: 0, pipelinePct: 0 };
  return {
    refurbPct:   Math.round((p.ageing   / total) * 100),
    pipelinePct: Math.round((p.upcoming / total) * 100),
  };
}

/** Get a sector by id; throws if not present. */
export function getSector(id: string): SectorData {
  const s = SECTOR_DATA[id];
  if (!s) throw new Error(`Unknown sector id: ${id}`);
  return s;
}
