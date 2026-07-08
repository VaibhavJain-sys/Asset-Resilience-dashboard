// =============================================================================
// Capacity formatter — single source of truth for converting raw sector
// capacity totals into the right display unit & string.
//
// The raw unit varies by sector (see metricLabels.capacity in each JSON):
//   - Power sectors (Solar, Wind on/offshore, Hydro, Nuclear, Coal, O&G) store MW
//   - Data Centers stores kW
//   - LNG Export / LNG Import store mtpa (million tonnes per annum)
//   - Steel stores ttpa (thousand tonnes per annum)
//   - Ethylene stores Kt/yr (kilotonnes per year)
//   - Cement stores Mt/yr (megatonnes per year), but total is 0 in source data
//
// Display rules (per user spec):
//   - MW   → GW       (÷ 1,000)
//   - kW   → GW       (÷ 1,000,000)
//   - ttpa → mtpa     (÷ 1,000)
//   - Kt/yr → Mt/yr   (÷ 1,000)
//   - mtpa → mtpa     (unchanged)
//   - Mt/yr → Mt/yr   (unchanged)
//
// Used by: TileGrid, LifecycleRiskOverlay, GeoRow, ArchetypeBars.
// =============================================================================

import { SECTOR_DATA, LIVE_SECTOR_IDS } from "@/lib/sectors";

export interface CapacityDisplay {
  value: string;   // formatted number, e.g. "3,602"
  unit: string;    // display unit, e.g. "GW", "mtpa", "Mt/yr"
}

/** Look up raw capacity unit ("MW" / "kW" / "mtpa" / etc.) for a sector display name. */
export function capacityRawUnit(displayName: string): string {
  for (const id of LIVE_SECTOR_IDS) {
    const d = SECTOR_DATA[id];
    if (d && d.name === displayName) {
      return d.metricLabels?.capacity ?? "MW";
    }
  }
  return "MW";
}

/** Format a raw capacity total into the right display unit per sector. */
export function formatCapacity(rawTotal: number, displayName: string): CapacityDisplay {
  const unit = capacityRawUnit(displayName);

  const round = (n: number) => Math.round(n).toLocaleString("en-US");

  switch (unit) {
    case "kW":    return { value: round(rawTotal / 1_000_000), unit: "GW" };
    case "MW":    return { value: round(rawTotal / 1_000),     unit: "GW" };
    case "GW":    return { value: round(rawTotal),             unit: "GW" };
    case "ttpa":  return { value: round(rawTotal / 1_000),     unit: "mtpa" };
    case "Kt/yr": return { value: round(rawTotal / 1_000),     unit: "Mt/yr" };
    case "mtpa":  return { value: round(rawTotal),             unit: "mtpa" };
    case "Mt/yr": return { value: round(rawTotal),             unit: "Mt/yr" };
    default:      return { value: round(rawTotal),             unit };
  }
}

/** Convenience: single-string version for chart right-labels ("3,602 GW", "1,452 mtpa"). */
export function formatCapacityString(rawTotal: number, displayName: string): string {
  const d = formatCapacity(rawTotal, displayName);
  return `${d.value} ${d.unit}`;
}
