// =============================================================================
// Export helpers — CSV download, print/PDF, PNG image capture.
// Pure client-side; CSV + Print need no deps. PNG capture uses html2canvas
// (added to package.json).
// =============================================================================

import { SECTOR_DATA, LIVE_SECTOR_IDS } from "@/lib/sectors";
import { PHYSICAL_RISK_DATA } from "@/lib/physicalRisk";

// -----------------------------------------------------------------------------
// CSV
// -----------------------------------------------------------------------------

function escapeCsv(v: string | number | undefined | null): string {
  if (v === undefined || v === null) return "";
  const s = String(v);
  if (/[",\n\r]/.test(s)) return `"${s.replace(/"/g, '""')}"`;
  return s;
}

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

/**
 * Build a single wide CSV with one row per sector containing the most
 * commonly-needed columns: sector, plant counts (total + per-bucket),
 * raw capacity, capacity unit, physical risk composite + 7 hazards,
 * lifecycle %s, avg age, refurb cycle.
 */
export function downloadAllSectorDataAsCsv() {
  const headers = [
    "sector",
    "plants_total",
    "plants_upcoming",
    "plants_new",
    "plants_ageing",
    "capacity_total_raw",
    "capacity_unit",
    "avg_age_yrs",
    "refurb_cycle_yrs",
    "risk_composite",
    "risk_water",
    "risk_drought",
    "risk_flood",
    "risk_landslide",
    "risk_wildfire",
    "risk_cyclone",
    "risk_heat",
    "pct_upcoming",
    "pct_new",
    "pct_ageing",
  ];

  const rows: string[][] = [];
  rows.push(headers);

  for (const id of LIVE_SECTOR_IDS) {
    const s = SECTOR_DATA[id];
    if (!s) continue;
    const risk = PHYSICAL_RISK_DATA.find((r) => r.sector === s.name);

    // Sum per-bucket from regional data
    const sum = { upcoming: 0, new: 0, ageing: 0 };
    const cap = { upcoming: 0, new: 0, ageing: 0 };
    (["APAC", "EMEA", "Americas"] as const).forEach((reg) => {
      const r = s.regions?.[reg];
      if (!r) return;
      (Object.keys(sum) as Array<keyof typeof sum>).forEach((k) => {
        sum[k] += (r.plants?.[k] as number) || 0;
        cap[k] += (r.capacity?.[k] as number) || 0;
      });
    });

    const totalPlants = sum.upcoming + sum.new + sum.ageing;
    const totalCap   = cap.upcoming + cap.new + cap.ageing;

    rows.push([
      s.name,
      String(totalPlants),
      String(sum.upcoming),
      String(sum.new),
      String(sum.ageing),
      String(totalCap),
      s.metricLabels?.capacity ?? "",
      String(s.deepDive?.averageAge ?? ""),
      String(s.lifecycle?.refurbCycleYears ?? ""),
      risk ? risk.composite.toFixed(2) : "",
      risk ? risk.Water.toFixed(2) : "",
      risk ? risk.Drought.toFixed(2) : "",
      risk ? risk.Flood.toFixed(2) : "",
      risk ? risk.Landslide.toFixed(2) : "",
      risk ? risk.Wildfire.toFixed(2) : "",
      risk ? risk.Cyclone.toFixed(2) : "",
      risk ? risk.Heat.toFixed(2) : "",
      risk ? String(risk.up) : "",
      risk ? String(risk.new) : "",
      risk ? String(risk.age) : "",
    ]);
  }

  const csv = rows.map((r) => r.map(escapeCsv).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8" });
  const ts = new Date().toISOString().slice(0, 10);
  downloadBlob(blob, `asset-resilience-dashboard-${ts}.csv`);
}

// -----------------------------------------------------------------------------
// Print / Save as PDF (uses browser's native print dialog)
// -----------------------------------------------------------------------------

export function printDashboard() {
  window.print();
}

// -----------------------------------------------------------------------------
// PNG image capture via html2canvas
// -----------------------------------------------------------------------------

/** Capture the current dashboard view as a PNG and trigger a download. */
export async function downloadDashboardAsPng() {
  // Dynamic import keeps html2canvas out of the initial bundle.
  const html2canvas = (await import("html2canvas")).default;

  // Target the main content area by data attribute (set on the wrapper div).
  // Fallback to document.body if not found.
  const target =
    (document.querySelector("[data-export-root]") as HTMLElement) ||
    document.body;

  const canvas = await html2canvas(target, {
    backgroundColor: "#FFFFFF",
    scale: 2, // 2x for retina sharpness
    useCORS: true,
    logging: false,
  });

  canvas.toBlob((blob) => {
    if (!blob) return;
    const ts = new Date().toISOString().slice(0, 10);
    downloadBlob(blob, `asset-resilience-dashboard-${ts}.png`);
  }, "image/png");
}
