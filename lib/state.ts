"use client";
import { create } from "zustand";
import { ALL_SECTORS } from "./data";
import type { Region, ViewMode } from "./data";

// Default to all live sectors selected — keeps the chip count accurate after
// the dashboard grew from 2 to 13 live sectors.
const ALL_LIVE_SECTOR_NAMES = ALL_SECTORS.filter((s) => s.live).map((s) => s.name);

interface FilterState {
  selectedSectors: Set<string>;
  view: ViewMode;
  selectedRegions: Set<Region>;
  setSelectedSectors: (s: Set<string>) => void;
  toggleSector: (name: string) => void;
  setView: (v: ViewMode) => void;
  toggleRegion: (r: Region) => void;
  setSelectedRegions: (r: Set<Region>) => void;
  resetFilters: () => void;
}

export const useFilterStore = create<FilterState>((set) => ({
  selectedSectors: new Set(ALL_LIVE_SECTOR_NAMES),
  view: "both",
  selectedRegions: new Set(["APAC", "EMEA", "Americas"] as Region[]),

  setSelectedSectors: (s) => set({ selectedSectors: new Set(s) }),
  toggleSector: (name) =>
    set((state) => {
      const next = new Set(state.selectedSectors);
      if (next.has(name)) next.delete(name);
      else next.add(name);
      return { selectedSectors: next };
    }),
  setView: (v) => set({ view: v }),
  toggleRegion: (r) =>
    set((state) => {
      const next = new Set(state.selectedRegions);
      if (next.has(r)) next.delete(r);
      else next.add(r);
      return { selectedRegions: next };
    }),
  setSelectedRegions: (r) => set({ selectedRegions: new Set(r) }),
  resetFilters: () =>
    set({
      selectedSectors: new Set(ALL_LIVE_SECTOR_NAMES),
      view: "both",
      selectedRegions: new Set(["APAC", "EMEA", "Americas"] as Region[]),
    }),
}));
