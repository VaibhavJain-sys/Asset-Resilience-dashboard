"use client";

import { KpiCard, ChartCard } from "@/app/components/deep/DeepComponents";
import StackedPair from "@/app/components/deep/StackedPair";
import StackedTriple from "@/app/components/deep/StackedTriple";
import StackedQuad from "@/app/components/deep/StackedQuad";
import AddressableFleetBar from "@/app/components/deep/AddressableFleetBar";
import CountryHeatmap from "@/app/components/deep/CountryHeatmap";
import { getSector, sectorBucketTotals, regionBucketTotals, sectorRegionTotals, toPercents } from "@/lib/sectors";
import { LIFECYCLE_BUCKETS } from "@/lib/lifecycleBuckets";
import { LIFECYCLE_METADATA } from "@/lib/lifecycleMetadata";
import ResilienceFlow from "./ResilienceFlow";

// =============================================================================
// All Hydropower numbers below are derived from lib/lifecycleBuckets.ts (4-bucket system)
// plus regional breakdowns from lib/sectors.ts. Lifecycle buckets are:
// Upcoming, Young, Mature & Ageing, End-of-Life.
// Items still hardcoded (NOT in JSON yet):
//   - Plant-size distribution buckets (44/36/8/13 and 6/19/13/61)
//   - Regional avg plant size (499/363/226 MW)
// See docs/SECTOR_DATA.md.
// =============================================================================
const HYDRO = getSector("hydropower");
const HYDRO_BUCKETS = LIFECYCLE_BUCKETS["Hydropower"];
const HYDRO_PLANT_PCT = {
  upcoming: HYDRO_BUCKETS.upcoming.pct_plants,
  young: HYDRO_BUCKETS.young.pct_plants,
  mature_ageing: HYDRO_BUCKETS.mature_ageing.pct_plants,
  eol: HYDRO_BUCKETS.eol.pct_plants,
  // For compatibility with custom bars (maps new→young, ageing→mature_ageing+eol)
  new: HYDRO_BUCKETS.young.pct_plants,
  ageing: HYDRO_BUCKETS.mature_ageing.pct_plants + HYDRO_BUCKETS.eol.pct_plants,
};
const HYDRO_CAP_PCT = {
  upcoming: HYDRO_BUCKETS.upcoming.pct_capacity,
  young: HYDRO_BUCKETS.young.pct_capacity,
  mature_ageing: HYDRO_BUCKETS.mature_ageing.pct_capacity,
  eol: HYDRO_BUCKETS.eol.pct_capacity,
  // For compatibility with custom bars (maps new→young, ageing→mature_ageing+eol)
  new: HYDRO_BUCKETS.young.pct_capacity,
  ageing: HYDRO_BUCKETS.mature_ageing.pct_capacity + HYDRO_BUCKETS.eol.pct_capacity,
};
const HYDRO_TOTAL_PLANTS = HYDRO_BUCKETS.upcoming.plants + HYDRO_BUCKETS.young.plants + HYDRO_BUCKETS.mature_ageing.plants + HYDRO_BUCKETS.eol.plants;
const HYDRO_TOTAL_CAP_MW = HYDRO_BUCKETS.upcoming.capacity + HYDRO_BUCKETS.young.capacity + HYDRO_BUCKETS.mature_ageing.capacity + HYDRO_BUCKETS.eol.capacity;
const HYDRO_TOTAL_CAP_GW = Math.round(HYDRO_TOTAL_CAP_MW / 1000);
// For KPI cards that reference old 3-bucket system (mapped as: new→young, ageing→mature_ageing+eol)
const HYDRO_PLANTS_ALL = {
  upcoming: HYDRO_BUCKETS.upcoming.plants,
  new: HYDRO_BUCKETS.young.plants,
  ageing: HYDRO_BUCKETS.mature_ageing.plants + HYDRO_BUCKETS.eol.plants,
};
const HYDRO_CAP_ALL = {
  upcoming: HYDRO_BUCKETS.upcoming.capacity,
  new: HYDRO_BUCKETS.young.capacity,
  ageing: HYDRO_BUCKETS.mature_ageing.capacity + HYDRO_BUCKETS.eol.capacity,
};

const HYDRO_REGION_PLANTS = sectorRegionTotals(HYDRO, "plants");
const HYDRO_REGION_CAP    = sectorRegionTotals(HYDRO, "capacity");
const REGION_PLANT_PCT = {
  APAC:     Math.round(HYDRO_REGION_PLANTS.APAC     / HYDRO_TOTAL_PLANTS * 100),
  EMEA:     Math.round(HYDRO_REGION_PLANTS.EMEA     / HYDRO_TOTAL_PLANTS * 100),
  Americas: Math.round(HYDRO_REGION_PLANTS.Americas / HYDRO_TOTAL_PLANTS * 100),
};
const REGION_CAP_PCT = {
  APAC:     Math.round(HYDRO_REGION_CAP.APAC     / HYDRO_TOTAL_CAP_MW * 100),
  EMEA:     Math.round(HYDRO_REGION_CAP.EMEA     / HYDRO_TOTAL_CAP_MW * 100),
  Americas: Math.round(HYDRO_REGION_CAP.Americas / HYDRO_TOTAL_CAP_MW * 100),
};

// Region × bucket cross-tabs (remap old 3-bucket to new 4-bucket for regional display)
const APAC_OLD     = regionBucketTotals(HYDRO, "APAC",     "plants");
const EMEA_OLD     = regionBucketTotals(HYDRO, "EMEA",     "plants");
const AMERICAS_OLD = regionBucketTotals(HYDRO, "Americas", "plants");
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
const APAC_CAP_OLD     = regionBucketTotals(HYDRO, "APAC",     "capacity");
const EMEA_CAP_OLD     = regionBucketTotals(HYDRO, "EMEA",     "capacity");
const AMERICAS_CAP_OLD = regionBucketTotals(HYDRO, "Americas", "capacity");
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

const fmtNum  = (n: number) => n.toLocaleString("en-US");
const fmtGW   = (mw: number) => `${Math.round(mw / 1000).toLocaleString("en-US")} GW`;
const fmtGWnu = (mw: number) => Math.round(mw / 1000).toLocaleString("en-US");

// Import the SectorIcon component
function SectorIcon({ name, size = 32, color = "#CC0000" }: { name: string; size?: number; color?: string }) {
  const s = size;
  switch (name) {
    case "Hydropower":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Dam wall */}
          <rect x="3" y="18" width="26" height="4" rx="1" fill={color} opacity="0.15" />
          <rect x="3" y="18" width="26" height="4" rx="1" stroke={color} strokeWidth="1.5" />
          {/* Water wave above */}
          <path d="M3 14 Q7 10 11 14 Q15 18 19 14 Q23 10 29 14" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M3 17 Q7 13 11 17 Q15 21 19 17 Q23 13 29 17" stroke={color} strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.4" />
          {/* Turbine outlet */}
          <rect x="13" y="22" width="6" height="6" rx="1" fill={color} opacity="0.2" stroke={color} strokeWidth="1.2" />
          {/* Flow arrow */}
          <line x1="16" y1="22" x2="16" y2="28" stroke={color} strokeWidth="1" opacity="0.5" />
        </svg>
      );
    default:
      return null;
  }
}

interface HydroDeepDiveProps {
  onBack: () => void;
}

// Lifecycle archetype card for deep dive
interface ArchCard {
  num: number;
  title: string;
  stage: string;
  topColor: string;
  statsOrBadge: React.ReactNode;
  moment: string;
  description: string;
}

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
      {/* Stats or badge panel */}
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

export default function HydroDeepDive({ onBack }: HydroDeepDiveProps) {
  const hydreArchCards: ArchCard[] = [
    {
      num: 1,
      title: "Build smart",
      stage: "Upcoming / pre-commissioning",
      topColor: "#CC0000",
      statsOrBadge: <StatPanel stats={[{ val: fmtNum(HYDRO_PLANTS_ALL.upcoming), label: "Plants" }, { val: fmtGW(HYDRO_CAP_ALL.upcoming), label: "Capacity" }]} />,
      moment: "Pre-commercial operation date",
      description: "For hydropower, resilience is a civil-engineering choice embedded through dam height, spillway capacity, intake design, and flood-resilient site selection. Once concrete is poured, retrofit costs multiply. Window closes at financial investment decision.",
    },
    {
      num: 2,
      title: "Proactive resilience",
      stage: "<25 yrs operating",
      topColor: "#2E2E38",
      statsOrBadge: <StatPanel stats={[{ val: fmtNum(HYDRO_PLANTS_ALL.new), label: "Plants" }, { val: fmtGW(HYDRO_CAP_ALL.new), label: "Capacity" }]} />,
      moment: "Act ahead of the next cycle",
      description: "Asset is operational but decades away from a turbine or spillway refurbishment trigger. Resilience must be addressed proactively through dam safety upgrades, real-time monitoring, and climate-stress modelling, despite no immediate economic case for intervention.",
    },
    {
      num: 3,
      title: "Renew decisively",
      stage: "25+ yrs operating",
      topColor: "#6B7280",
      statsOrBadge: <StatPanel stats={[{ val: fmtNum(HYDRO_PLANTS_ALL.ageing), label: "Plants" }, { val: fmtGW(HYDRO_CAP_ALL.ageing), label: "Capacity" }]} />,
      moment: "Refurbishment or life-extension decision",
      description: "Two paths: bundle resilience upgrades into the next major turbine/spillway refurbishment, or act immediately. Older dams face escalating exposure to extreme flood events, sediment accumulation, and shifting hydrology. Replacement vs. life-extension must be a decisive, strategic choice.",
    },
    {
      num: 4,
      title: "No action needed",
      stage: "Certification-driven, lifecycle-agnostic",
      topColor: "#A9D18E",
      statsOrBadge: <CertBadgePanel certName="Hydropower Sustainability Standard" certSub="Independent third-party verification" />,
      moment: "Verified at design & operations",
      description: "Plants whose dam safety, environmental flow management, and climate-resilient design have been verified through independent third-party certification (e.g., the Hydropower Sustainability Standard, or HSS), confirming alignment with internationally agreed sustainability and resilience criteria.",
    },
  ];

  const ageLegend = [
    { color: "#333333", label: "Upcoming" },
    { color: "#CC0000", label: "Young" },
    { color: "#737373", label: "Mature & Ageing" },
    { color: "#B3B3B3", label: "EOL" },
  ];

  const regionLegend = [
    { color: "#1F4E79", label: "APAC" },
    { color: "#5B9BD5", label: "EMEA" },
    { color: "#9DC3E6", label: "Americas" },
  ];

  const yellowLegend = [
    { color: "#FBEFC0", label: "Small (<100 MW)" },
    { color: "#F2DC8C", label: "Mid (100-500 MW)" },
    { color: "#E8C547", label: "Large (500-1,000 MW)" },
    { color: "#BF8F00", label: "Mega (1,000+ MW)" },
  ];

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
          <span style={{ fontSize: 32, fontWeight: 700, color: "#111827" }}>Hydropower deep-dive</span>
          <div style={{ flexShrink: 0 }}>
            <SectorIcon name="Hydropower" size={44} color="#CC0000" />
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <SectionHeader>Key metrics</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16, marginBottom: 0 }}>
        <KpiCard value={fmtNum(HYDRO_TOTAL_PLANTS)} label="Total plants" subLabel="Operating + upcoming, globally" />
        <KpiCard value={`${fmtNum(HYDRO_TOTAL_CAP_GW)} GW`} label="Total cumulative capacity" subLabel="Operating + upcoming, globally" />
        <KpiCard value={`${HYDRO.deepDive.averageAge} yrs`} label="Average plant age" subLabel="For operating plants" />
        <KpiCard value={`~${LIFECYCLE_METADATA["Hydropower"].refurb_cycle} yrs`} label="Avg refurbishment cycle" subLabel="Avg. replacement cycle for turbines, spillway and gateways" />
      </div>

      {/* Section 1.5 — Geographic distribution (country choropleth) */}
      <SectionHeader>Geographic distribution</SectionHeader>
      <CountryHeatmap sector="Hydropower" />

      {/* Section 2 */}
      <SectionHeader>Asset lifecycle & regional overview</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16, marginBottom: 0 }}>
        {/* Chart 2.1 */}
        <ChartCard
          title="Age bucket distribution: all plants"
          callout={`${HYDRO_PLANT_PCT.mature_ageing + HYDRO_PLANT_PCT.eol}% of plants are ≥21 years old, confirming a long-cycle ageing asset base. Average age = ${HYDRO.deepDive.averageAge} yrs`}
          footnote="Hydro lifecycle buckets: Upcoming (pre-commissioning), Young (<21 yrs), Mature & Ageing (≥21 yrs), EOL."
        >
          <StackedPair
            bars={[
              {
                total: fmtNum(HYDRO_TOTAL_PLANTS),
                label: "Plants (#)",
                segments: [
                  { pct: HYDRO_PLANT_PCT.upcoming, color: "#333333" },
                  { pct: HYDRO_PLANT_PCT.young,      color: "#CC0000" },
                  { pct: HYDRO_PLANT_PCT.mature_ageing,   color: "#737373" },
                  { pct: HYDRO_PLANT_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtNum(HYDRO_TOTAL_CAP_GW),
                label: "Capacity",
                segments: [
                  { pct: HYDRO_CAP_PCT.upcoming, color: "#333333" },
                  { pct: HYDRO_CAP_PCT.young,      color: "#CC0000" },
                  { pct: HYDRO_CAP_PCT.mature_ageing,   color: "#737373" },
                  { pct: HYDRO_CAP_PCT.eol,   color: "#B3B3B3" },
                ],
              },
            ]}
            legend={ageLegend}
          />
        </ChartCard>

        {/* Chart 2.2 */}
        <ChartCard
          title="Regional split: plants and capacity"
          callout={`APAC commands ${REGION_CAP_PCT.APAC}% of global capacity, 3x larger than Americas or EMEA`}
          footnote="APAC avg plant size = 499 MW vs. Americas 363 MW vs. EMEA 226 MW. APAC skews to mega projects."
        >
          <StackedPair
            bars={[
              {
                total: fmtNum(HYDRO_TOTAL_PLANTS),
                label: "Plants (#)",
                segments: [
                  { pct: REGION_PLANT_PCT.APAC,     color: "#1F4E79" },
                  { pct: REGION_PLANT_PCT.EMEA,     color: "#5B9BD5" },
                  { pct: REGION_PLANT_PCT.Americas, color: "#9DC3E6" },
                ],
              },
              {
                total: fmtNum(HYDRO_TOTAL_CAP_GW),
                label: "Capacity",
                segments: [
                  { pct: REGION_CAP_PCT.APAC,     color: "#1F4E79" },
                  { pct: REGION_CAP_PCT.EMEA,     color: "#5B9BD5" },
                  { pct: REGION_CAP_PCT.Americas, color: "#9DC3E6" },
                ],
              },
            ]}
            legend={regionLegend}
          />
        </ChartCard>

        {/* Chart 2.3 */}
        <ChartCard
          title="Age bucket by region: # of plants"
          callout={`Americas & EMEA carry the oldest plant concentrations, with ${AMERICAS_PLANTS_PCT.mature_ageing + AMERICAS_PLANTS_PCT.eol}% and ${EMEA_PLANTS_PCT.mature_ageing + EMEA_PLANTS_PCT.eol}% of regional plants in Mature & Ageing or EOL stages`}
          footnote={`Of ${fmtNum(HYDRO_PLANTS_ALL.ageing)} plants in mature/ageing or EOL stages globally, the majority sit in Americas and EMEA. APAC's plant count is younger with more upcoming pipeline.`}
        >
          <StackedQuad
            bars={[
              {
                total: fmtNum(HYDRO_REGION_PLANTS.APAC),
                label: "APAC",
                segments: [
                  { pct: APAC_PLANTS_PCT.upcoming, color: "#333333" },
                  { pct: APAC_PLANTS_PCT.young,      color: "#CC0000" },
                  { pct: APAC_PLANTS_PCT.mature_ageing,   color: "#737373" },
                  { pct: APAC_PLANTS_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtNum(HYDRO_REGION_PLANTS.Americas),
                label: "Americas",
                segments: [
                  { pct: AMERICAS_PLANTS_PCT.upcoming, color: "#333333" },
                  { pct: AMERICAS_PLANTS_PCT.young,      color: "#CC0000" },
                  { pct: AMERICAS_PLANTS_PCT.mature_ageing,   color: "#737373" },
                  { pct: AMERICAS_PLANTS_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtNum(HYDRO_REGION_PLANTS.EMEA),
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

      {/* Section 3 */}
      <SectionHeader>Refurbishment cycle & actions required</SectionHeader>
      <div style={{ background: "#FAFAFA", border: "1px solid #E5E7EB", padding: "22px 24px 20px" }}>
        <ResilienceFlow sector="Hydropower" />
      </div>

      {/* Section 4 */}
      <SectionHeader>Additional insights</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {/* Addressable fleet bar */}
        <AddressableFleetBar
          sector="Hydropower"
          plants={`~${fmtNum(HYDRO_TOTAL_PLANTS)} plants`}
          avgCycle={`${LIFECYCLE_METADATA["Hydropower"].refurb_cycle} yrs`}
        />

        {/* Chart 4.1 */}
        <ChartCard
          title="Plant size distribution: capacity and plant count"
          callout="789 mega plants (13% of count) carry 61% of global capacity, a clear hardening focus area"
          footnote="Mega plants average 1,848 MW each. The smallest 44% of plants by count hold just 6% of capacity, while the largest 13% hold 61%."
        >
          <StackedPair
            bars={[
              {
                // NOTE: size-bucket percentages (44/36/8/13) are NOT in JSON yet. Hardcoded until schema extends.
                total: fmtNum(HYDRO_TOTAL_PLANTS),
                label: "Plants (#)",
                segments: [
                  { pct: 44, color: "#FBEFC0" },
                  { pct: 36, color: "#F2DC8C" },
                  { pct: 8,  color: "#E8C547" },
                  { pct: 13, color: "#BF8F00" },
                ],
              },
              {
                // NOTE: size-bucket percentages (6/19/13/61) are NOT in JSON yet. Hardcoded until schema extends.
                total: fmtNum(HYDRO_TOTAL_CAP_GW),
                label: "Capacity",
                segments: [
                  { pct: 6,  color: "#FBEFC0" },
                  { pct: 19, color: "#F2DC8C" },
                  { pct: 13, color: "#E8C547" },
                  { pct: 61, color: "#BF8F00" },
                ],
              },
            ]}
            legend={yellowLegend}
          />
        </ChartCard>

        {/* Chart 4.2 */}
        <ChartCard
          title="Age bucket by region: capacity"
          callout={`APAC's pipeline is ${APAC_CAP_PCT.upcoming}% of its total capacity; EMEA and Americas carry ${EMEA_CAP_PCT.mature_ageing}% and ${AMERICAS_CAP_PCT.mature_ageing}% in assets ≥21 years old`}
          footnote="APAC pipeline dominates due to large-scale new hydro projects. EMEA and Americas refurb risk is concentrated in the legacy operating fleet."
        >
          <StackedQuad
            bars={[
              {
                total: fmtGWnu(HYDRO_REGION_CAP.APAC),
                label: "APAC",
                segments: [
                  { pct: APAC_CAP_PCT.upcoming, color: "#333333" },
                  { pct: APAC_CAP_PCT.young,      color: "#CC0000" },
                  { pct: APAC_CAP_PCT.mature_ageing,   color: "#737373" },
                  { pct: APAC_CAP_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtGWnu(HYDRO_REGION_CAP.Americas),
                label: "Americas",
                segments: [
                  { pct: AMERICAS_CAP_PCT.upcoming, color: "#333333" },
                  { pct: AMERICAS_CAP_PCT.young,      color: "#CC0000" },
                  { pct: AMERICAS_CAP_PCT.mature_ageing,   color: "#737373" },
                  { pct: AMERICAS_CAP_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtGWnu(HYDRO_REGION_CAP.EMEA),
                label: "EMEA",
                segments: [
                  { pct: EMEA_CAP_PCT.upcoming, color: "#333333" },
                  { pct: EMEA_CAP_PCT.young,      color: "#CC0000" },
                  { pct: EMEA_CAP_PCT.mature_ageing,   color: "#737373" },
                  { pct: EMEA_CAP_PCT.eol,   color: "#B3B3B3" },
                ],
              },
            ]}
            legend={ageLegend}
          />
        </ChartCard>
      </div>
    </div>
  );
}

function LifecycleBarsHydro() {
  const rows = [
    {
      label: "# of plants",
      segs: [
        { pct: HYDRO_PLANT_PCT.upcoming, color: "#333333", posLabel: `${HYDRO_PLANT_PCT.upcoming}%`, left: "6%" },
        { pct: HYDRO_PLANT_PCT.young,      color: "#CC0000", posLabel: `${HYDRO_PLANT_PCT.young}%`,      left: "28%" },
        { pct: HYDRO_PLANT_PCT.mature_ageing,   color: "#737373", posLabel: `${HYDRO_PLANT_PCT.mature_ageing}%`,   left: "65%" },
        { pct: HYDRO_PLANT_PCT.eol,   color: "#B3B3B3", posLabel: `${HYDRO_PLANT_PCT.eol}%`,   left: "88%" },
      ],
    },
    {
      label: "Capacity",
      segs: [
        { pct: HYDRO_CAP_PCT.upcoming, color: "#333333", posLabel: `${HYDRO_CAP_PCT.upcoming}%`, left: "8%" },
        { pct: HYDRO_CAP_PCT.young,      color: "#CC0000", posLabel: `${HYDRO_CAP_PCT.young}%`,      left: "38%" },
        { pct: HYDRO_CAP_PCT.mature_ageing,   color: "#737373", posLabel: `${HYDRO_CAP_PCT.mature_ageing}%`,   left: "75%" },
        { pct: HYDRO_CAP_PCT.eol,   color: "#B3B3B3", posLabel: `${HYDRO_CAP_PCT.eol}%`,   left: "92%" },
      ],
    },
  ];

  return (
    <div style={{ marginBottom: 20 }}>
      {rows.map((row) => (
        <div key={row.label} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
          <div style={{ width: 100, textAlign: "right", fontSize: 12, fontWeight: 700, color: "#1F2937", flexShrink: 0 }}>
            {row.label}
          </div>
          <div style={{ flex: 1, position: "relative" }}>
            {/* Percent labels above */}
            <div style={{ position: "relative", height: 18 }}>
              {row.segs.map((seg, i) => (
                <span
                  key={i}
                  style={{ position: "absolute", left: seg.left, transform: "translateX(-50%)", fontSize: 11, fontWeight: 700, color: "#111827" }}
                >
                  {seg.posLabel}
                </span>
              ))}
            </div>
            {/* Bar */}
            <div style={{ display: "flex", height: 28, overflow: "hidden" }}>
              {row.segs.map((seg, i) => (
                <div key={i} style={{ width: `${seg.pct}%`, background: seg.color }} />
              ))}
            </div>
          </div>
        </div>
      ))}
      {/* Legend */}
      <div style={{ display: "flex", gap: 16, justifyContent: "center" }}>
        {[
          { color: "#333333", label: "Upcoming" },
          { color: "#CC0000", label: "Young" },
          { color: "#737373", label: "Mature & Ageing" },
          { color: "#CC0000", label: "EOL" },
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
