"use client";

import React from "react";
import { KpiCard, ChartCard } from "@/app/components/deep/DeepComponents";
import StackedPair from "@/app/components/deep/StackedPair";
import StackedTriple from "@/app/components/deep/StackedTriple";
import StackedQuad from "@/app/components/deep/StackedQuad";
import AddressableFleetBar from "@/app/components/deep/AddressableFleetBar";
import CountryHeatmap from "@/app/components/deep/CountryHeatmap";
import HazardBreakdown from "@/app/components/macro/HazardBreakdown";
import ResilienceFlow from "./ResilienceFlow";
import {
  getSector,
  sectorBucketTotals,
  regionBucketTotals,
  sectorRegionTotals,
  toPercents,
  type SectorData,
} from "@/lib/sectors";
import { LIFECYCLE_BUCKETS } from "@/lib/lifecycleBuckets";
import { LIFECYCLE_METADATA } from "@/lib/lifecycleMetadata";

// =============================================================================
// Generic sector deep-dive — same layout as Solar/Hydro, fully data-driven.
//
// All numerical fields (totals, percentages, KPIs) are derived from the sector's
// JSON via lib/sectors. The per-sector config below controls only:
//   - Display name / icon / capacity unit
//   - Static copy (callouts, footnotes, archetype card descriptions)
//   - Plant-size distribution buckets (NOT in JSON yet — hardcoded per sector)
//   - Cert details for card 4
//
// To add a new sector: define a SectorDeepDiveConfig and pass it as prop.
// =============================================================================

export interface PlantSizeBuckets {
  plants:   [number, number, number, number]; // small, mid, large, mega
  capacity: [number, number, number, number];
}

export interface SectorDeepDiveConfig {
  // Sector identification
  sectorId: string;                 // matches a key in SECTOR_DATA
  displayName: string;              // e.g. "Solar deep-dive" — full title is `${displayName} deep-dive`
  iconSvg: React.ReactNode;         // 44px SVG icon

  // Units
  capacityUnitDisplay: "GW" | "MW" | "Mt/yr" | "mtpa" | "Kt/yr" | "ttpa" | string;
  capacityIsMW: boolean;            // if true, divide by 1000 to display GW

  // KPI strip
  refurbCycleSubLabel: string;      // e.g. "Panel/inverter replacement"

  // Section 2 chart copy
  ageBucketCallout?: string;        // optional override — defaults to a derived template
  ageBucketFootnote: string;
  regionalSplitCallout?: string;
  regionalSplitFootnote: string;
  ageByRegionCallout?: string;
  ageByRegionFootnote: string;

  // Section 3 lifecycle archetypes intro + 4 card descriptions
  intro: string;                    // italic paragraph above lifecycle bars
  archetypeCard1Description: string;
  archetypeCard2Description: string;
  archetypeCard3Description: string;
  archetypeCard4Description: string;
  certName: string;                 // for card 4 (e.g. "IFC PS / IEC Certification")
  certSub: string;                  // (e.g. "Independent third-party verification")

  // Section 4 plant-size distribution (hardcoded per sector, NOT in JSON yet)
  plantSize: PlantSizeBuckets;
  plantSizeCallout: string;
  plantSizeFootnote: string;
  plantSizeLegend: { color: string; label: string }[];

  // Section 4 region × capacity copy
  regionCapacityCallout?: string;
  regionCapacityFootnote: string;
}

interface SectorDeepDiveProps {
  config: SectorDeepDiveConfig;
  onBack: () => void;
}

interface ArchCard {
  num: number;
  title: string;
  stage: string;
  topColor: string;
  statsOrBadge: React.ReactNode;
  moment: string;
  description: string;
}

// -----------------------------------------------------------------------------
// Small presentational sub-components (identical to Solar/Hydro versions)
// -----------------------------------------------------------------------------
function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.1em", color: "#6B7280", borderBottom: "1px solid #E5E7EB", paddingBottom: 4, marginTop: 28, marginBottom: 12 }}>
      {children}
    </div>
  );
}

function DeepArchCard({ card }: { card: ArchCard }) {
  const isDark = card.topColor !== "#A9D18E";
  const numTextColor = isDark ? "white" : "#1F2937";
  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", borderTop: `4px solid ${card.topColor}`, padding: "14px 14px 12px" }}>
      <div style={{ width: 22, height: 22, borderRadius: "50%", background: card.topColor, display: "flex", alignItems: "center", justifyContent: "center", marginBottom: 6 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: numTextColor }}>{card.num}</span>
      </div>
      <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", marginBottom: 3 }}>{card.title}</div>
      <div style={{ fontSize: 11, fontWeight: 600, color: "#6B7280", marginBottom: 8 }}>{card.stage}</div>
      <div style={{ borderTop: "1px solid #E5E7EB", borderBottom: "1px solid #E5E7EB", padding: "8px 0", marginBottom: 8 }}>
        {card.statsOrBadge}
      </div>
      <div style={{ fontSize: 9, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em", color: "#9CA3AF", marginBottom: 3 }}>
        Moment that matters
      </div>
      <div style={{ fontSize: 11, fontWeight: 700, color: "#1F2937", marginBottom: 8 }}>{card.moment}</div>
      <div style={{ fontSize: 11.5, color: "#6B7280", lineHeight: 1.5, marginTop: 8 }}>{card.description}</div>
    </div>
  );
}

function StatPanel({ stats }: { stats: { val: string; label: string }[] }) {
  return (
    <div style={{ display: "flex", gap: 16 }}>
      {stats.map((s) => (
        <div key={s.label}>
          <div style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>{s.val}</div>
          <div style={{ fontSize: 9.5, fontWeight: 600, textTransform: "uppercase", color: "#6B7280", letterSpacing: "0.04em" }}>{s.label}</div>
        </div>
      ))}
    </div>
  );
}

function CertBadgePanel({ certName, certSub }: { certName: string; certSub: string }) {
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
      <div style={{ width: 28, height: 28, borderRadius: "50%", background: "#A9D18E", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <span style={{ fontSize: 16, fontWeight: 700, color: "#1F2937" }}>&#10003;</span>
      </div>
      <div>
        <div style={{ fontSize: 13, fontWeight: 700, color: "#1F2937" }}>{certName}</div>
        <div style={{ fontSize: 10, color: "#6B7280" }}>{certSub}</div>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// Main generic component
// -----------------------------------------------------------------------------
export default function SectorDeepDive({ config, onBack }: SectorDeepDiveProps) {
  const SECTOR: SectorData = getSector(config.sectorId);

  // ----- Derive every number from LIFECYCLE_BUCKETS (4-bucket system) -----
  const BUCKETS = LIFECYCLE_BUCKETS[config.displayName];
  const PLANT_PCT = {
    upcoming: BUCKETS.upcoming.pct_plants,
    young: BUCKETS.young.pct_plants,
    mature_ageing: BUCKETS.mature_ageing.pct_plants,
    eol: BUCKETS.eol.pct_plants,
    // For compatibility with custom bars (maps new→young, ageing→mature_ageing+eol)
    new: BUCKETS.young.pct_plants,
    ageing: BUCKETS.mature_ageing.pct_plants + BUCKETS.eol.pct_plants,
  };
  const CAP_PCT = {
    upcoming: BUCKETS.upcoming.pct_capacity,
    young: BUCKETS.young.pct_capacity,
    mature_ageing: BUCKETS.mature_ageing.pct_capacity,
    eol: BUCKETS.eol.pct_capacity,
    // For compatibility with custom bars (maps new→young, ageing→mature_ageing+eol)
    new: BUCKETS.young.pct_capacity,
    ageing: BUCKETS.mature_ageing.pct_capacity + BUCKETS.eol.pct_capacity,
  };
  // For KPI cards that reference old 3-bucket system
  const PLANTS_ALL = {
    upcoming: BUCKETS.upcoming.plants,
    new: BUCKETS.young.plants,
    ageing: BUCKETS.mature_ageing.plants + BUCKETS.eol.plants,
  };
  const CAP_ALL = {
    upcoming: BUCKETS.upcoming.capacity,
    new: BUCKETS.young.capacity,
    ageing: BUCKETS.mature_ageing.capacity + BUCKETS.eol.capacity,
  };
  const TOTAL_PLANTS  = BUCKETS.upcoming.plants + BUCKETS.young.plants + BUCKETS.mature_ageing.plants + BUCKETS.eol.plants;
  const TOTAL_CAP_RAW = BUCKETS.upcoming.capacity + BUCKETS.young.capacity + BUCKETS.mature_ageing.capacity + BUCKETS.eol.capacity;
  // Some sectors have no capacity data in source workbook (e.g. Cement).
  // When that's the case we hide all capacity bars/cards rather than showing
  // empty "0" placeholders.
  const hasCapacity = TOTAL_CAP_RAW > 0;

  // Capacity display: divide by 1000 if MW->GW; else show raw with unit
  const fmtCapDisplay = (raw: number) => {
    if (config.capacityIsMW) return Math.round(raw / 1000).toLocaleString("en-US");
    return Math.round(raw).toLocaleString("en-US");
  };
  const fmtCapWithUnit = (raw: number) => `${fmtCapDisplay(raw)} ${config.capacityUnitDisplay}`;

  const TOTAL_CAP_DISPLAY = fmtCapDisplay(TOTAL_CAP_RAW);

  // Region totals + percentages
  const REGION_PLANTS = sectorRegionTotals(SECTOR, "plants");
  const REGION_CAP    = sectorRegionTotals(SECTOR, "capacity");
  const REGION_PLANT_PCT = {
    APAC:     TOTAL_PLANTS  > 0 ? Math.round(REGION_PLANTS.APAC     / TOTAL_PLANTS  * 100) : 0,
    EMEA:     TOTAL_PLANTS  > 0 ? Math.round(REGION_PLANTS.EMEA     / TOTAL_PLANTS  * 100) : 0,
    Americas: TOTAL_PLANTS  > 0 ? Math.round(REGION_PLANTS.Americas / TOTAL_PLANTS  * 100) : 0,
  };
  const REGION_CAP_PCT = {
    APAC:     TOTAL_CAP_RAW > 0 ? Math.round(REGION_CAP.APAC     / TOTAL_CAP_RAW * 100) : 0,
    EMEA:     TOTAL_CAP_RAW > 0 ? Math.round(REGION_CAP.EMEA     / TOTAL_CAP_RAW * 100) : 0,
    Americas: TOTAL_CAP_RAW > 0 ? Math.round(REGION_CAP.Americas / TOTAL_CAP_RAW * 100) : 0,
  };

  // Region × bucket cross-tabs (remap old 3-bucket to new 4-bucket for regional display)
  const APAC_OLD     = regionBucketTotals(SECTOR, "APAC",     "plants");
  const EMEA_OLD     = regionBucketTotals(SECTOR, "EMEA",     "plants");
  const AMERICAS_OLD = regionBucketTotals(SECTOR, "Americas", "plants");
  const APAC_PLANTS_PCT = {
    upcoming: APAC_OLD.upcoming ? Math.round(APAC_OLD.upcoming / (APAC_OLD.upcoming + APAC_OLD.new + APAC_OLD.ageing) * 100) : 0,
    young: APAC_OLD.new ? Math.round(APAC_OLD.new / (APAC_OLD.upcoming + APAC_OLD.new + APAC_OLD.ageing) * 100) : 0,
    mature_ageing: APAC_OLD.ageing ? Math.round(APAC_OLD.ageing / (APAC_OLD.upcoming + APAC_OLD.new + APAC_OLD.ageing) * 100) : 0,
    eol: 0,
  };
  const EMEA_PLANTS_PCT = {
    upcoming: EMEA_OLD.upcoming ? Math.round(EMEA_OLD.upcoming / (EMEA_OLD.upcoming + EMEA_OLD.new + EMEA_OLD.ageing) * 100) : 0,
    young: EMEA_OLD.new ? Math.round(EMEA_OLD.new / (EMEA_OLD.upcoming + EMEA_OLD.new + EMEA_OLD.ageing) * 100) : 0,
    mature_ageing: EMEA_OLD.ageing ? Math.round(EMEA_OLD.ageing / (EMEA_OLD.upcoming + EMEA_OLD.new + EMEA_OLD.ageing) * 100) : 0,
    eol: 0,
  };
  const AMERICAS_PLANTS_PCT = {
    upcoming: AMERICAS_OLD.upcoming ? Math.round(AMERICAS_OLD.upcoming / (AMERICAS_OLD.upcoming + AMERICAS_OLD.new + AMERICAS_OLD.ageing) * 100) : 0,
    young: AMERICAS_OLD.new ? Math.round(AMERICAS_OLD.new / (AMERICAS_OLD.upcoming + AMERICAS_OLD.new + AMERICAS_OLD.ageing) * 100) : 0,
    mature_ageing: AMERICAS_OLD.ageing ? Math.round(AMERICAS_OLD.ageing / (AMERICAS_OLD.upcoming + AMERICAS_OLD.new + AMERICAS_OLD.ageing) * 100) : 0,
    eol: 0,
  };
  const APAC_CAP_OLD     = regionBucketTotals(SECTOR, "APAC",     "capacity");
  const EMEA_CAP_OLD     = regionBucketTotals(SECTOR, "EMEA",     "capacity");
  const AMERICAS_CAP_OLD = regionBucketTotals(SECTOR, "Americas", "capacity");
  const APAC_CAP_PCT = {
    upcoming: APAC_CAP_OLD.upcoming ? Math.round(APAC_CAP_OLD.upcoming / (APAC_CAP_OLD.upcoming + APAC_CAP_OLD.new + APAC_CAP_OLD.ageing) * 100) : 0,
    young: APAC_CAP_OLD.new ? Math.round(APAC_CAP_OLD.new / (APAC_CAP_OLD.upcoming + APAC_CAP_OLD.new + APAC_CAP_OLD.ageing) * 100) : 0,
    mature_ageing: APAC_CAP_OLD.ageing ? Math.round(APAC_CAP_OLD.ageing / (APAC_CAP_OLD.upcoming + APAC_CAP_OLD.new + APAC_CAP_OLD.ageing) * 100) : 0,
    eol: 0,
  };
  const EMEA_CAP_PCT = {
    upcoming: EMEA_CAP_OLD.upcoming ? Math.round(EMEA_CAP_OLD.upcoming / (EMEA_CAP_OLD.upcoming + EMEA_CAP_OLD.new + EMEA_CAP_OLD.ageing) * 100) : 0,
    young: EMEA_CAP_OLD.new ? Math.round(EMEA_CAP_OLD.new / (EMEA_CAP_OLD.upcoming + EMEA_CAP_OLD.new + EMEA_CAP_OLD.ageing) * 100) : 0,
    mature_ageing: EMEA_CAP_OLD.ageing ? Math.round(EMEA_CAP_OLD.ageing / (EMEA_CAP_OLD.upcoming + EMEA_CAP_OLD.new + EMEA_CAP_OLD.ageing) * 100) : 0,
    eol: 0,
  };
  const AMERICAS_CAP_PCT = {
    upcoming: AMERICAS_CAP_OLD.upcoming ? Math.round(AMERICAS_CAP_OLD.upcoming / (AMERICAS_CAP_OLD.upcoming + AMERICAS_CAP_OLD.new + AMERICAS_CAP_OLD.ageing) * 100) : 0,
    young: AMERICAS_CAP_OLD.new ? Math.round(AMERICAS_CAP_OLD.new / (AMERICAS_CAP_OLD.upcoming + AMERICAS_CAP_OLD.new + AMERICAS_CAP_OLD.ageing) * 100) : 0,
    mature_ageing: AMERICAS_CAP_OLD.ageing ? Math.round(AMERICAS_CAP_OLD.ageing / (AMERICAS_CAP_OLD.upcoming + AMERICAS_CAP_OLD.new + AMERICAS_CAP_OLD.ageing) * 100) : 0,
    eol: 0,
  };

  const fmtNum = (n: number) => n.toLocaleString("en-US");

  const cycle = LIFECYCLE_METADATA[config.sectorId]?.refurb_cycle ?? SECTOR.lifecycle.refurbCycleYears;

  const ageLegend = [
    { color: "#333333", label: "Upcoming" },
    { color: "#CC0000", label: `Young (<${cycle} yrs)` },
    { color: "#737373", label: `Mature & Ageing (≥${cycle} yrs)` },
    { color: "#B3B3B3", label: "EOL" },
  ];

  const regionLegend = [
    { color: "#1F4E79", label: "APAC" },
    { color: "#5B9BD5", label: "EMEA" },
    { color: "#9DC3E6", label: "Americas" },
  ];

  // Helper: build the stats row for an archetype card. If there's no capacity
  // data (e.g. Cement), show only the Plants metric — avoid empty/zero capacity.
  const archStats = (plants: number, capacity: number) => {
    const stats = [{ val: fmtNum(plants), label: "Plants" }];
    if (hasCapacity) {
      stats.push({ val: fmtCapWithUnit(capacity), label: "Capacity" });
    }
    return stats;
  };

  // Archetype cards (data-driven; descriptions from config)
  const archCards: ArchCard[] = [
    {
      num: 1,
      title: "Build smart",
      stage: "Upcoming / pre-commissioning",
      topColor: "#CC0000",
      statsOrBadge: <StatPanel stats={archStats(PLANTS_ALL.upcoming, CAP_ALL.upcoming)} />,
      moment: "Pre-commercial operation date",
      description: config.archetypeCard1Description,
    },
    {
      num: 2,
      title: "Proactive resilience",
      stage: `<${cycle} yrs operating`,
      topColor: "#2E2E38",
      statsOrBadge: <StatPanel stats={archStats(PLANTS_ALL.new, CAP_ALL.new)} />,
      moment: "Act ahead of the next cycle",
      description: config.archetypeCard2Description,
    },
    {
      num: 3,
      title: "Renew decisively",
      stage: `${cycle}+ yrs operating`,
      topColor: "#6B7280",
      statsOrBadge: <StatPanel stats={archStats(PLANTS_ALL.ageing, CAP_ALL.ageing)} />,
      moment: "Refurbishment or life-extension decision",
      description: config.archetypeCard3Description,
    },
    {
      num: 4,
      title: "No action needed",
      stage: "Certification-driven, lifecycle-agnostic",
      topColor: "#A9D18E",
      statsOrBadge: <CertBadgePanel certName={config.certName} certSub={config.certSub} />,
      moment: "Verified at design & operations",
      description: config.archetypeCard4Description,
    },
  ];

  // Default callouts (used if config doesn't override)
  const ageBucketCallout = config.ageBucketCallout
    ?? `${PLANT_PCT.young}% of the ${config.displayName.toLowerCase()} fleet is <${cycle} years old; the pipeline represents ${PLANT_PCT.upcoming}% of total plant count and ${CAP_PCT.upcoming}% of total capacity`;
  const regionalSplitCallout = config.regionalSplitCallout
    ?? `APAC commands ${REGION_CAP_PCT.APAC}% of global ${config.displayName.toLowerCase()} capacity and ${REGION_PLANT_PCT.APAC}% of total plant count`;
  const ageByRegionCallout = config.ageByRegionCallout
    ?? `All regions vary in lifecycle mix; Americas upcoming share at ${AMERICAS_PLANTS_PCT.upcoming}%`;
  const regionCapacityCallout = config.regionCapacityCallout
    ?? `APAC pipeline at ${APAC_CAP_PCT.upcoming}% of regional capacity; ageing capacity varies by region`;

  return (
    <div>
      {/* Back bar */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 16, marginBottom: 32 }}>
        <button
          onClick={onBack}
          style={{ background: "transparent", border: "1px solid #E5E7EB", padding: "6px 14px", fontSize: 12, fontWeight: 600, color: "#1F2937", cursor: "pointer", fontFamily: "inherit" }}
          onMouseEnter={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#CC0000"; (e.currentTarget as HTMLButtonElement).style.color = "#CC0000"; }}
          onMouseLeave={(e) => { (e.currentTarget as HTMLButtonElement).style.borderColor = "#E5E7EB"; (e.currentTarget as HTMLButtonElement).style.color = "#1F2937"; }}
        >
          &#8592; Back to sectors
        </button>
        <div style={{ display: "flex", alignItems: "center", gap: 16 }}>
          <span style={{ fontSize: 32, fontWeight: 700, color: "#111827" }}>{config.displayName} deep-dive</span>
          <div style={{ flexShrink: 0 }}>{config.iconSvg}</div>
        </div>
      </div>

      {/* KPI Strip */}
      <SectionHeader>Key metrics</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        <KpiCard value={fmtNum(TOTAL_PLANTS)} label="Total plants" subLabel="Operating + upcoming" />
        <KpiCard value={hasCapacity ? `${TOTAL_CAP_DISPLAY} ${config.capacityUnitDisplay}` : "—"} label="Total capacity" subLabel={hasCapacity ? "Operating + upcoming" : "No capacity data in source"} />
        <KpiCard value={`${SECTOR.deepDive.averageAge} yrs`} label="Average age" subLabel="Operating only" />
        <KpiCard value={`~${cycle} yrs`} label="Avg refurb cycle" subLabel={config.refurbCycleSubLabel} />
      </div>

      {/* Section 1.5 — Geographic distribution (country choropleth) */}
      <SectionHeader>Geographic distribution</SectionHeader>
      <CountryHeatmap sector={config.displayName} />

      {/* Section 2 — Asset lifecycle & regional overview */}
      <SectionHeader>Asset lifecycle & regional overview</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {/* Chart 2.1 — Age bucket distribution */}
        <ChartCard
          title="Age bucket distribution: all plants"
          callout={ageBucketCallout}
          footnote={config.ageBucketFootnote}
        >
          <StackedPair
            bars={
              hasCapacity
                ? [
                    {
                      total: fmtNum(TOTAL_PLANTS),
                      label: "Plants (#)",
                      segments: [
                        { pct: PLANT_PCT.upcoming, color: "#333333" },
                        { pct: PLANT_PCT.young,      color: "#CC0000" },
                        { pct: PLANT_PCT.mature_ageing,   color: "#737373" },
                        { pct: PLANT_PCT.eol,   color: "#B3B3B3" },
                      ],
                    },
                    {
                      total: TOTAL_CAP_DISPLAY,
                      label: "Capacity",
                      segments: [
                        { pct: CAP_PCT.upcoming, color: "#333333" },
                        { pct: CAP_PCT.young,      color: "#CC0000" },
                        { pct: CAP_PCT.mature_ageing,   color: "#737373" },
                        { pct: CAP_PCT.eol,   color: "#B3B3B3" },
                      ],
                    },
                  ]
                : [
                    {
                      total: fmtNum(TOTAL_PLANTS),
                      label: "Plants (#)",
                      segments: [
                        { pct: PLANT_PCT.upcoming, color: "#333333" },
                        { pct: PLANT_PCT.young,      color: "#CC0000" },
                        { pct: PLANT_PCT.mature_ageing,   color: "#737373" },
                        { pct: PLANT_PCT.eol,   color: "#B3B3B3" },
                      ],
                    },
                  ]
            }
            legend={ageLegend}
          />
        </ChartCard>

        {/* Chart 2.2 — Regional split */}
        <ChartCard
          title="Regional split: plants and capacity"
          callout={regionalSplitCallout}
          footnote={config.regionalSplitFootnote}
        >
          <StackedPair
            bars={
              hasCapacity
                ? [
                    {
                      total: fmtNum(TOTAL_PLANTS),
                      label: "Plants (#)",
                      segments: [
                        { pct: REGION_PLANT_PCT.APAC,     color: "#1F4E79" },
                        { pct: REGION_PLANT_PCT.EMEA,     color: "#5B9BD5" },
                        { pct: REGION_PLANT_PCT.Americas, color: "#9DC3E6" },
                      ],
                    },
                    {
                      total: TOTAL_CAP_DISPLAY,
                      label: "Capacity",
                      segments: [
                        { pct: REGION_CAP_PCT.APAC,     color: "#1F4E79" },
                        { pct: REGION_CAP_PCT.EMEA,     color: "#5B9BD5" },
                        { pct: REGION_CAP_PCT.Americas, color: "#9DC3E6" },
                      ],
                    },
                  ]
                : [
                    {
                      total: fmtNum(TOTAL_PLANTS),
                      label: "Plants (#)",
                      segments: [
                        { pct: REGION_PLANT_PCT.APAC,     color: "#1F4E79" },
                        { pct: REGION_PLANT_PCT.EMEA,     color: "#5B9BD5" },
                        { pct: REGION_PLANT_PCT.Americas, color: "#9DC3E6" },
                      ],
                    },
                  ]
            }
            legend={regionLegend}
          />
        </ChartCard>

        {/* Chart 2.3 — Age bucket by region: # of plants */}
        <ChartCard
          title="Age bucket by region: # of plants"
          callout={ageByRegionCallout}
          footnote={config.ageByRegionFootnote}
        >
          <StackedQuad
            bars={[
              {
                total: fmtNum(REGION_PLANTS.APAC),
                label: "APAC",
                segments: [
                  { pct: APAC_PLANTS_PCT.upcoming, color: "#333333" },
                  { pct: APAC_PLANTS_PCT.young,      color: "#CC0000" },
                  { pct: APAC_PLANTS_PCT.mature_ageing,   color: "#737373" },
                  { pct: APAC_PLANTS_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtNum(REGION_PLANTS.Americas),
                label: "Americas",
                segments: [
                  { pct: AMERICAS_PLANTS_PCT.upcoming, color: "#333333" },
                  { pct: AMERICAS_PLANTS_PCT.young,      color: "#CC0000" },
                  { pct: AMERICAS_PLANTS_PCT.mature_ageing,   color: "#737373" },
                  { pct: AMERICAS_PLANTS_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtNum(REGION_PLANTS.EMEA),
                label: "EMEA",
                segments: [
                  { pct: EMEA_PLANTS_PCT.upcoming, color: "#333333" },
                  { pct: EMEA_PLANTS_PCT.young,      color: "#CC0000" },
                  { pct: EMEA_PLANTS_PCT.mature_ageing,   color: "#737373" },
                  { pct: EMEA_PLANTS_PCT.eol,   color: "#B3B3B3" },
                ],
              },
            ]}
            legend={ageLegend}
          />
        </ChartCard>
      </div>

      {/* Section 3 — Refurbishment cycle & actions required */}
      <SectionHeader>Refurbishment cycle & actions required</SectionHeader>
      <div style={{ background: "#FAFAFA", border: "1px solid #E5E7EB", padding: "22px 24px 20px" }}>
        <ResilienceFlow sector={config.displayName} />
      </div>

      {/* Hazard breakdown (physical risk per hazard for this sector) — inserted before Additional insights */}
      <HazardBreakdown sectorName={config.displayName} />

      {/* Section 4 — Additional insights */}
      <SectionHeader>Additional insights</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: hasCapacity ? "repeat(3, 1fr)" : "repeat(2, 1fr)", gap: 16 }}>
        {/* Addressable fleet bar */}
        <AddressableFleetBar
          sector={config.displayName}
          plants={`~${fmtNum(TOTAL_PLANTS)} plants`}
          avgCycle={`${cycle} yrs`}
        />

        {/* Plant size distribution — hardcoded per sector via config */}
        <ChartCard
          title="Plant size distribution: capacity and plant count"
          callout={config.plantSizeCallout}
          footnote={config.plantSizeFootnote}
        >
          <StackedPair
            bars={
              hasCapacity
                ? [
                    {
                      // NOTE: size-bucket %s are NOT in JSON yet — set in per-sector config.
                      total: fmtNum(TOTAL_PLANTS),
                      label: "Plants (#)",
                      segments: [
                        { pct: config.plantSize.plants[0], color: "#FBEFC0" },
                        { pct: config.plantSize.plants[1], color: "#F2DC8C" },
                        { pct: config.plantSize.plants[2], color: "#E8C547" },
                        { pct: config.plantSize.plants[3], color: "#BF8F00" },
                      ],
                    },
                    {
                      total: TOTAL_CAP_DISPLAY,
                      label: "Capacity",
                      segments: [
                        { pct: config.plantSize.capacity[0], color: "#FBEFC0" },
                        { pct: config.plantSize.capacity[1], color: "#F2DC8C" },
                        { pct: config.plantSize.capacity[2], color: "#E8C547" },
                        { pct: config.plantSize.capacity[3], color: "#BF8F00" },
                      ],
                    },
                  ]
                : [
                    {
                      total: fmtNum(TOTAL_PLANTS),
                      label: "Plants (#)",
                      segments: [
                        { pct: config.plantSize.plants[0], color: "#FBEFC0" },
                        { pct: config.plantSize.plants[1], color: "#F2DC8C" },
                        { pct: config.plantSize.plants[2], color: "#E8C547" },
                        { pct: config.plantSize.plants[3], color: "#BF8F00" },
                      ],
                    },
                  ]
            }
            legend={config.plantSizeLegend}
          />
        </ChartCard>

        {/* Region × capacity — only shown when sector has capacity data */}
        {hasCapacity && (
          <ChartCard
            title="Age bucket by region: capacity"
            callout={regionCapacityCallout}
            footnote={config.regionCapacityFootnote}
          >
            <StackedQuad
              bars={[
                {
                  total: fmtCapDisplay(REGION_CAP.APAC),
                  label: "APAC",
                  segments: [
                    { pct: APAC_CAP_PCT.upcoming, color: "#333333" },
                    { pct: APAC_CAP_PCT.young,      color: "#CC0000" },
                    { pct: APAC_CAP_PCT.mature_ageing,   color: "#737373" },
                    { pct: APAC_CAP_PCT.eol, color: "#B3B3B3" },
                  ],
                },
                {
                  total: fmtCapDisplay(REGION_CAP.Americas),
                  label: "Americas",
                  segments: [
                    { pct: AMERICAS_CAP_PCT.upcoming, color: "#333333" },
                    { pct: AMERICAS_CAP_PCT.young,      color: "#CC0000" },
                    { pct: AMERICAS_CAP_PCT.mature_ageing,   color: "#737373" },
                    { pct: AMERICAS_CAP_PCT.eol, color: "#B3B3B3" },
                  ],
                },
                {
                  total: fmtCapDisplay(REGION_CAP.EMEA),
                  label: "EMEA",
                  segments: [
                    { pct: EMEA_CAP_PCT.upcoming, color: "#333333" },
                    { pct: EMEA_CAP_PCT.young,      color: "#CC0000" },
                    { pct: EMEA_CAP_PCT.mature_ageing,   color: "#737373" },
                    { pct: EMEA_CAP_PCT.eol, color: "#B3B3B3" },
                  ],
                },
              ]}
              legend={ageLegend}
            />
          </ChartCard>
        )}
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// LifecycleBars — Section 3 inline % bars (Plants + Capacity)
// -----------------------------------------------------------------------------
interface LifecycleBarsProps {
  plantPct: { upcoming: number; new: number; ageing: number };
  capPct:   { upcoming: number; new: number; ageing: number };
  cycle:    number;
  hasCapacity?: boolean;
}

function LifecycleBars({ plantPct, capPct, cycle, hasCapacity = true }: LifecycleBarsProps) {
  // Compute label positions to fall roughly in the midpoint of each segment
  const labelLeft = (segs: number[], idx: number) => {
    const start = segs.slice(0, idx).reduce((a, b) => a + b, 0);
    return `${start + segs[idx] / 2}%`;
  };
  const plantSegs = [plantPct.upcoming, plantPct.new, plantPct.ageing];
  const capSegs   = [capPct.upcoming,   capPct.new,   capPct.ageing];

  const rows = [
    {
      label: "# of plants",
      segs: [
        { pct: plantPct.upcoming, color: "#CC0000", posLabel: `${plantPct.upcoming}%`, left: labelLeft(plantSegs, 0) },
        { pct: plantPct.new,      color: "#2E2E38", posLabel: `${plantPct.new}%`,      left: labelLeft(plantSegs, 1) },
        { pct: plantPct.ageing,   color: "#6B7280", posLabel: `${plantPct.ageing}%`,   left: labelLeft(plantSegs, 2) },
      ],
    },
    ...(hasCapacity ? [{
      label: "Capacity",
      segs: [
        { pct: capPct.upcoming, color: "#CC0000", posLabel: `${capPct.upcoming}%`, left: labelLeft(capSegs, 0) },
        { pct: capPct.new,      color: "#2E2E38", posLabel: `${capPct.new}%`,      left: labelLeft(capSegs, 1) },
        { pct: capPct.ageing,   color: "#6B7280", posLabel: `${capPct.ageing}%`,   left: labelLeft(capSegs, 2) },
      ],
    }] : []),
  ];

  return (
    <div style={{ marginBottom: 20 }}>
      {rows.map((row) => (
        <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div style={{ width: 100, textAlign: "right", fontSize: 12, fontWeight: 700, color: "#1F2937", flexShrink: 0 }}>
            {row.label}
          </div>
          <div style={{ flex: 1, position: "relative" }}>
            <div style={{ position: "relative", height: 18 }}>
              {row.segs.map((seg, i) => seg.posLabel ? (
                <span
                  key={i}
                  style={{ position: "absolute", left: seg.left, transform: "translateX(-50%)", fontSize: 11, fontWeight: 700, color: "#111827" }}
                >
                  {seg.posLabel}
                </span>
              ) : null)}
            </div>
            <div style={{ display: "flex", height: 28, overflow: "hidden" }}>
              {row.segs.map((seg, i) => (
                <div key={i} style={{ width: `${seg.pct}%`, background: seg.color }} />
              ))}
            </div>
          </div>
        </div>
      ))}
      <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
        {[
          { color: "#CC0000", label: "Upcoming/pipeline" },
          { color: "#2E2E38", label: `New (<${cycle} yrs)` },
          { color: "#6B7280", label: `Ageing (>${cycle} yrs)` },
        ].map((l) => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 11, height: 11, background: l.color }} />
            <span style={{ fontSize: 11, color: "#1F2937" }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
