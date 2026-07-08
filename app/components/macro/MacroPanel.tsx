"use client";

import { useFilterStore } from "@/lib/state";
import LifecycleRiskOverlay from "@/app/components/macro/LifecycleRiskOverlay";
import GeoRow from "@/app/components/macro/GeoRow";
import AddressableFleetChart from "@/app/components/macro/AddressableFleetChart";
import SectorRanking from "@/app/components/macro/SectorRanking";
import ArchetypeBars from "@/app/components/macro/ArchetypeBars";

export default function MacroPanel() {
  const { view } = useFilterStore();
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
      {/* Row 1: Lifecycle (with physical risk toggle) */}
      <LifecycleRiskOverlay />

      {/* Row 2: Geographic */}
      <GeoRow />

      {/* Lifecycle Archetypes & Actions Required — now top of cross-sector view */}
      <ArchetypeBars />

      {/* Refurbishment Plant share — 2026-2036 */}
      <AddressableFleetChart view={view} />

      {/* Sector ranking by physical risk — moved to bottom */}
      <SectorRanking />

      {/* Source footer */}
      <div style={{ borderTop: "1px solid #E5E7EB", marginTop: 28, paddingTop: 12, fontSize: 11.5, color: "#6B7280" }}>
        <strong>Source:</strong> Global Energy Monitor, Litsearch and Bain Analyses · Physical risk: WWF Biodiversity Risk Filter (1–5 scale)
      </div>
    </div>
  );
}
