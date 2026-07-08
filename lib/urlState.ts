// =============================================================================
// URL <-> filter state helpers. Used by the Share→Copy Link feature so that
// pasting a shared URL into a new tab restores the exact dashboard view
// (selected sectors, view mode, selected regions).
//
// Encoding format (query string):
//   ?sectors=Solar,Coal,Nuclear   ← comma-separated, omit if all selected
//   &view=both|plants|capacity    ← omit if default ("both")
//   &regions=APAC,EMEA            ← comma-separated, omit if all selected
//
// All live sector names are URL-encoded so em-dashes etc. survive the round-trip.
// =============================================================================

import { ALL_SECTORS } from "@/lib/data";
import type { Region, ViewMode } from "@/lib/data";

const ALL_LIVE_NAMES = () => ALL_SECTORS.filter((s) => s.live).map((s) => s.name);
const ALL_REGIONS: Region[] = ["APAC", "EMEA", "Americas"];

export interface ShareableState {
  selectedSectors: Set<string>;
  view: ViewMode;
  selectedRegions: Set<Region>;
}

/** Build a URL query string from the current filter state. Omits params at default values. */
export function encodeStateToQuery(s: ShareableState): string {
  const params = new URLSearchParams();

  const liveNames = ALL_LIVE_NAMES();
  const allSectorsSelected = liveNames.every((n) => s.selectedSectors.has(n)) && s.selectedSectors.size === liveNames.length;
  if (!allSectorsSelected && s.selectedSectors.size > 0) {
    params.set("sectors", liveNames.filter((n) => s.selectedSectors.has(n)).join(","));
  }

  if (s.view !== "both") {
    params.set("view", s.view);
  }

  const allRegionsSelected = ALL_REGIONS.every((r) => s.selectedRegions.has(r)) && s.selectedRegions.size === ALL_REGIONS.length;
  if (!allRegionsSelected && s.selectedRegions.size > 0) {
    params.set("regions", ALL_REGIONS.filter((r) => s.selectedRegions.has(r)).join(","));
  }

  const qs = params.toString();
  return qs ? "?" + qs : "";
}

/** Build the full shareable URL for the current page + state. */
export function buildShareableUrl(s: ShareableState): string {
  if (typeof window === "undefined") return "";
  const base = window.location.origin + window.location.pathname;
  return base + encodeStateToQuery(s);
}

/** Read URL search params and produce a partial state to merge into the store on mount. */
export function decodeStateFromQuery(qs: string): Partial<ShareableState> | null {
  if (!qs) return null;
  const params = new URLSearchParams(qs.startsWith("?") ? qs.slice(1) : qs);

  const out: Partial<ShareableState> = {};

  const sectorsParam = params.get("sectors");
  if (sectorsParam) {
    const names = sectorsParam.split(",").map((n) => n.trim()).filter(Boolean);
    const valid = new Set(ALL_LIVE_NAMES());
    out.selectedSectors = new Set(names.filter((n) => valid.has(n)));
  }

  const viewParam = params.get("view");
  if (viewParam === "both" || viewParam === "plants" || viewParam === "capacity") {
    out.view = viewParam;
  }

  const regionsParam = params.get("regions");
  if (regionsParam) {
    const regions = regionsParam.split(",").map((r) => r.trim()).filter(Boolean) as Region[];
    const valid: Set<Region> = new Set(ALL_REGIONS);
    out.selectedRegions = new Set(regions.filter((r) => valid.has(r as Region)));
  }

  return Object.keys(out).length > 0 ? out : null;
}
