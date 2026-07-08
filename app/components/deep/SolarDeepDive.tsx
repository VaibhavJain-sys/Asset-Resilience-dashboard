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
// All Solar numbers below are derived from lib/lifecycleBuckets.ts (4-bucket system)
// plus regional breakdowns from lib/sectors.ts. Lifecycle buckets are:
// Upcoming, Young, Mature & Ageing, End-of-Life.
// =============================================================================
const SOLAR = getSector("solar");
const SOLAR_BUCKETS = LIFECYCLE_BUCKETS["Solar"];
const SOLAR_PLANT_PCT = {
  upcoming: SOLAR_BUCKETS.upcoming.pct_plants,
  young: SOLAR_BUCKETS.young.pct_plants,
  mature_ageing: SOLAR_BUCKETS.mature_ageing.pct_plants,
  eol: SOLAR_BUCKETS.eol.pct_plants,
  // For compatibility with custom LifecycleBars (maps new→young, ageing→mature_ageing+eol)
  new: SOLAR_BUCKETS.young.pct_plants,
  ageing: SOLAR_BUCKETS.mature_ageing.pct_plants + SOLAR_BUCKETS.eol.pct_plants,
};
const SOLAR_CAP_PCT = {
  upcoming: SOLAR_BUCKETS.upcoming.pct_capacity,
  young: SOLAR_BUCKETS.young.pct_capacity,
  mature_ageing: SOLAR_BUCKETS.mature_ageing.pct_capacity,
  eol: SOLAR_BUCKETS.eol.pct_capacity,
  // For compatibility with custom bars (maps new→young, ageing→mature_ageing+eol)
  new: SOLAR_BUCKETS.young.pct_capacity,
  ageing: SOLAR_BUCKETS.mature_ageing.pct_capacity + SOLAR_BUCKETS.eol.pct_capacity,
};
const SOLAR_TOTAL_PLANTS = SOLAR_BUCKETS.upcoming.plants + SOLAR_BUCKETS.young.plants + SOLAR_BUCKETS.mature_ageing.plants + SOLAR_BUCKETS.eol.plants;
const SOLAR_TOTAL_CAP_MW = SOLAR_BUCKETS.upcoming.capacity + SOLAR_BUCKETS.young.capacity + SOLAR_BUCKETS.mature_ageing.capacity + SOLAR_BUCKETS.eol.capacity;
const SOLAR_TOTAL_CAP_GW = Math.round(SOLAR_TOTAL_CAP_MW / 1000);
// For KPI cards that reference old 3-bucket system (mapped as: new→young, ageing→mature_ageing+eol)
const SOLAR_PLANTS_ALL = {
  upcoming: SOLAR_BUCKETS.upcoming.plants,
  new: SOLAR_BUCKETS.young.plants,
  ageing: SOLAR_BUCKETS.mature_ageing.plants + SOLAR_BUCKETS.eol.plants,
};
const SOLAR_CAP_ALL = {
  upcoming: SOLAR_BUCKETS.upcoming.capacity,
  new: SOLAR_BUCKETS.young.capacity,
  ageing: SOLAR_BUCKETS.mature_ageing.capacity + SOLAR_BUCKETS.eol.capacity,
};

// Region totals (for cross-tabs)
const SOLAR_REGION_PLANTS = sectorRegionTotals(SOLAR, "plants");
const SOLAR_REGION_CAP    = sectorRegionTotals(SOLAR, "capacity");
const REGION_PLANT_PCT = {
  APAC:     Math.round(SOLAR_REGION_PLANTS.APAC     / SOLAR_TOTAL_PLANTS * 100),
  EMEA:     Math.round(SOLAR_REGION_PLANTS.EMEA     / SOLAR_TOTAL_PLANTS * 100),
  Americas: Math.round(SOLAR_REGION_PLANTS.Americas / SOLAR_TOTAL_PLANTS * 100),
};
const REGION_CAP_PCT = {
  APAC:     Math.round(SOLAR_REGION_CAP.APAC     / SOLAR_TOTAL_CAP_MW * 100),
  EMEA:     Math.round(SOLAR_REGION_CAP.EMEA     / SOLAR_TOTAL_CAP_MW * 100),
  Americas: Math.round(SOLAR_REGION_CAP.Americas / SOLAR_TOTAL_CAP_MW * 100),
};

// Region × bucket cross-tabs (remap old 3-bucket to new 4-bucket for regional display)
const APAC_OLD     = regionBucketTotals(SOLAR, "APAC",     "plants");
const EMEA_OLD     = regionBucketTotals(SOLAR, "EMEA",     "plants");
const AMERICAS_OLD = regionBucketTotals(SOLAR, "Americas", "plants");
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
const APAC_CAP_OLD     = regionBucketTotals(SOLAR, "APAC",     "capacity");
const EMEA_CAP_OLD     = regionBucketTotals(SOLAR, "EMEA",     "capacity");
const AMERICAS_CAP_OLD = regionBucketTotals(SOLAR, "Americas", "capacity");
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
    case "Solar":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Sun */}
          <circle cx="16" cy="12" r="4" fill={color} opacity="0.2" stroke={color} strokeWidth="1.5" />
          {/* Rays */}
          {[0,45,90,135,180,225,270,315].map((deg) => {
            const r1 = 6, r2 = 9;
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={16 + r1 * Math.cos(rad)}
                y1={12 + r1 * Math.sin(rad)}
                x2={16 + r2 * Math.cos(rad)}
                y2={12 + r2 * Math.sin(rad)}
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            );
          })}
          {/* Panel grid */}
          <rect x="4" y="22" width="24" height="7" rx="1" fill={color} opacity="0.12" stroke={color} strokeWidth="1.3" />
          <line x1="12" y1="22" x2="12" y2="29" stroke={color} strokeWidth="1" opacity="0.5" />
          <line x1="20" y1="22" x2="20" y2="29" stroke={color} strokeWidth="1" opacity="0.5" />
          <line x1="4" y1="25.5" x2="28" y2="25.5" stroke={color} strokeWidth="1" opacity="0.5" />
        </svg>
      );
    default:
      return null;
  }
}

interface SolarDeepDiveProps {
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

function LifecycleBars() {
  const rows = [
    {
      label: "# of plants",
      segs: [
        { pct: SOLAR_PLANT_PCT.upcoming, color: "#333333", posLabel: `${SOLAR_PLANT_PCT.upcoming}%`, left: "5%" },
        { pct: SOLAR_PLANT_PCT.young,      color: "#CC0000", posLabel: `${SOLAR_PLANT_PCT.young}%`,      left: "33%" },
        { pct: SOLAR_PLANT_PCT.mature_ageing, color: "#737373", posLabel: `${SOLAR_PLANT_PCT.mature_ageing}%`,   left: "69%" },
        { pct: SOLAR_PLANT_PCT.eol, color: "#B3B3B3", posLabel: `${SOLAR_PLANT_PCT.eol}%`,   left: "88%" },
      ],
    },
    {
      label: "Capacity",
      segs: [
        { pct: SOLAR_CAP_PCT.upcoming, color: "#333333", posLabel: `${SOLAR_CAP_PCT.upcoming}%`, left: "8%" },
        { pct: SOLAR_CAP_PCT.young,      color: "#CC0000", posLabel: `${SOLAR_CAP_PCT.young}%`,      left: "48%" },
        { pct: SOLAR_CAP_PCT.mature_ageing, color: "#737373", posLabel: `${SOLAR_CAP_PCT.mature_ageing}%`,   left: "81%" },
        { pct: SOLAR_CAP_PCT.eol,   color: "#B3B3B3", posLabel: `${SOLAR_CAP_PCT.eol}%`,   left: "92%" },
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
          { color: "#333333", label: "Upcoming/pipeline" },
          { color: "#CC0000", label: "New (<10 yrs)" },
          { color: "#737373", label: "Ageing (>10 yrs)" },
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

export default function SolarDeepDive({ onBack }: SolarDeepDiveProps) {
  const solarArchCards: ArchCard[] = [
    {
      num: 1,
      title: "Build smart",
      stage: "Upcoming / pre-commissioning",
      topColor: "#CC0000",
      statsOrBadge: <StatPanel stats={[{ val: fmtNum(SOLAR_PLANTS_ALL.upcoming), label: "Plants" }, { val: fmtGW(SOLAR_CAP_ALL.upcoming), label: "Capacity" }]} />,
      moment: "Pre-commercial operation date",
      description: "For solar, resilience is locked in at design: site selection above flood zones, hail-resistant module glass, robust racking and tracker systems, and balance-of-system specs rated for local climate extremes. Retrofitting any of these post-commissioning is rarely economic. Window closes at financial investment decision.",
    },
    {
      num: 2,
      title: "Proactive resilience",
      stage: "<10 yrs operating",
      topColor: "#2E2E38",
      statsOrBadge: <StatPanel stats={[{ val: fmtNum(SOLAR_PLANTS_ALL.new), label: "Plants" }, { val: fmtGW(SOLAR_CAP_ALL.new), label: "Capacity" }]} />,
      moment: "Act ahead of the next cycle",
      description: "The vast majority of the solar fleet is still within its first operating decade. Assets are functioning but haven't yet reached the natural intervention trigger. Resilience must be proactively addressed through monitoring, module-level hardening assessments, and climate-stress modelling before the inverter and panel replacement window opens.",
    },
    {
      num: 3,
      title: "Renew decisively",
      stage: "10+ yrs operating",
      topColor: "#6B7280",
      statsOrBadge: <StatPanel stats={[{ val: fmtNum(SOLAR_PLANTS_ALL.ageing), label: "Plants" }, { val: fmtGW(SOLAR_CAP_ALL.ageing), label: "Capacity" }]} />,
      moment: "Refurbishment or life-extension decision",
      description: "Older solar assets are approaching or past the first major component replacement cycle. Bundle resilience upgrades - improved panel specs, racking reinforcement, thermal management - into the repowering or life-extension decision. The economic window is narrow but the cost of inaction compounds.",
    },
    {
      num: 4,
      title: "No action needed",
      stage: "Certification-driven, lifecycle-agnostic",
      topColor: "#A9D18E",
      statsOrBadge: <CertBadgePanel certName="IFC PS / IEC Certification" certSub="Independent third-party verification" />,
      moment: "Verified at design & operations",
      description: "Solar assets independently certified under IFC Performance Standards or IEC standards for climate and environmental resilience have already embedded verified resilience into their design and operations. No incremental action is required; the focus is on maintaining certification status through operational monitoring.",
    },
  ];

  const ageLegend = [
    { color: "#333333", label: "Upcoming" },
    { color: "#CC0000", label: "Young" },
    { color: "#737373", label: "Mature & Ageing" },
    { color: "#B3B3B3", label: "EOL Onset" },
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
          <span style={{ fontSize: 32, fontWeight: 700, color: "#111827" }}>Solar deep-dive</span>
          <div style={{ flexShrink: 0 }}>
            <SectorIcon name="Solar" size={44} color="#CC0000" />
          </div>
        </div>
      </div>

      {/* KPI Strip */}
      <SectionHeader>Key metrics</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 16 }}>
        <KpiCard value={fmtNum(SOLAR_TOTAL_PLANTS)} label="Total plants" subLabel="Operating + upcoming" />
        <KpiCard value={`${fmtNum(SOLAR_TOTAL_CAP_GW)} GW`} label="Total capacity" subLabel="Operating + upcoming" />
        <KpiCard value={`${SOLAR.deepDive.averageAge} yrs`} label="Average age" subLabel="Operating only" />
        <KpiCard value={`~${LIFECYCLE_METADATA["Solar"].refurb_cycle} yrs`} label="Avg refurb cycle" subLabel="Panel/inverter replacement" />
      </div>

      {/* Section 2 */}
      <SectionHeader>Asset lifecycle & regional overview</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {/* Chart 2.1 */}
        <ChartCard
          title="Age bucket distribution: all plants"
          callout={`${Math.round(SOLAR_PLANT_PCT.young)}% of the solar fleet is in the young operating phase; the pipeline represents ${Math.round(SOLAR_PLANT_PCT.upcoming)}% of total plant count and ${Math.round(SOLAR_CAP_PCT.upcoming)}% of total capacity`}
          footnote="Solar lifecycle thresholds: <10 yrs (new), >10 yrs (ageing). Upcoming = pre-commissioning pipeline."
        >
          <StackedPair
            bars={[
              {
                total: fmtNum(SOLAR_TOTAL_PLANTS),
                label: "Plants (#)",
                segments: [
                  { pct: SOLAR_PLANT_PCT.upcoming, color: "#CCCCCC" },
                  { pct: SOLAR_PLANT_PCT.young,      color: "#F8D7D7" },
                  { pct: SOLAR_PLANT_PCT.mature_ageing,   color: "#EFA7A7" },
                  { pct: SOLAR_PLANT_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtNum(SOLAR_TOTAL_CAP_GW),
                label: "Capacity",
                segments: [
                  { pct: SOLAR_CAP_PCT.upcoming, color: "#CCCCCC" },
                  { pct: SOLAR_CAP_PCT.young,      color: "#F8D7D7" },
                  { pct: SOLAR_CAP_PCT.mature_ageing,   color: "#EFA7A7" },
                  { pct: SOLAR_CAP_PCT.eol,   color: "#B3B3B3" },
                ],
              },
            ]}
            legend={ageLegend}
          />
        </ChartCard>

        {/* Chart 2.2 */}
        <ChartCard
          title="Regional split: plants and capacity"
          callout={`APAC commands ${REGION_CAP_PCT.APAC}% of global solar capacity and ${REGION_PLANT_PCT.APAC}% of total plant count`}
          footnote="APAC avg plant size = 56 MW vs. Americas 35 MW vs. EMEA 24 MW. APAC's plant base skews materially larger than EMEA's distributed-heavy mix."
        >
          <StackedPair
            bars={[
              {
                total: fmtNum(SOLAR_TOTAL_PLANTS),
                label: "Plants (#)",
                segments: [
                  { pct: REGION_PLANT_PCT.APAC,     color: "#1F4E79" },
                  { pct: REGION_PLANT_PCT.EMEA,     color: "#5B9BD5" },
                  { pct: REGION_PLANT_PCT.Americas, color: "#9DC3E6" },
                ],
              },
              {
                total: fmtNum(SOLAR_TOTAL_CAP_GW),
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
          callout={`All regions dominated by young fleet; Americas has highest upcoming share at ${AMERICAS_PLANTS_PCT.upcoming}%`}
          footnote="Solar fleet is uniformly young across all regions. Americas has a slightly higher pipeline share reflecting newer market development activity."
        >
          <StackedQuad
            bars={[
              {
                total: fmtNum(SOLAR_REGION_PLANTS.APAC),
                label: "APAC",
                segments: [
                  { pct: APAC_PLANTS_PCT.upcoming, color: "#333333" },
                  { pct: APAC_PLANTS_PCT.young,      color: "#CC0000" },
                  { pct: APAC_PLANTS_PCT.mature_ageing,   color: "#737373" },
                  { pct: APAC_PLANTS_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtNum(SOLAR_REGION_PLANTS.Americas),
                label: "Americas",
                segments: [
                  { pct: AMERICAS_PLANTS_PCT.upcoming, color: "#333333" },
                  { pct: AMERICAS_PLANTS_PCT.young,      color: "#CC0000" },
                  { pct: AMERICAS_PLANTS_PCT.mature_ageing,   color: "#737373" },
                  { pct: AMERICAS_PLANTS_PCT.eol,   color: "#B3B3B3" },
                ],
              },
              {
                total: fmtNum(SOLAR_REGION_PLANTS.EMEA),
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
        <ResilienceFlow sector="Solar" />
      </div>

      {/* Section 4 */}
      <SectionHeader>Additional insights</SectionHeader>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 16 }}>
        {/* Addressable fleet bar */}
        <AddressableFleetBar
          sector="Solar"
          plants={`~${fmtNum(SOLAR_TOTAL_PLANTS)} plants`}
          avgCycle={`${LIFECYCLE_METADATA["Solar"].refurb_cycle} yrs`}
        />

        {/* Plant size distribution */}
        <ChartCard
          title="Plant size distribution: capacity and plant count"
          callout="Solar fleet is overwhelmingly small-to-mid scale; the largest plants hold outsized capacity share"
          footnote="The distributed nature of solar means small plants dominate count, but mid-to-large utility-scale assets hold most capacity and are the primary hardening focus."
        >
          <StackedPair
            bars={[
              {
                // NOTE: size-bucket percentages (62/28/7/3) are NOT in JSON yet. Hardcoded until schema extends.
                total: fmtNum(SOLAR_TOTAL_PLANTS),
                label: "Plants (#)",
                segments: [
                  { pct: 62, color: "#FBEFC0" },
                  { pct: 28, color: "#F2DC8C" },
                  { pct: 7, color: "#E8C547" },
                  { pct: 3, color: "#BF8F00" },
                ],
              },
              {
                // NOTE: size-bucket percentages (12/41/25/22) are NOT in JSON yet. Hardcoded until schema extends.
                total: fmtNum(SOLAR_TOTAL_CAP_GW),
                label: "Capacity",
                segments: [
                  { pct: 12, color: "#FBEFC0" },
                  { pct: 41, color: "#F2DC8C" },
                  { pct: 25, color: "#E8C547" },
                  { pct: 22, color: "#BF8F00" },
                ],
              },
            ]}
            legend={yellowLegend}
          />
        </ChartCard>

        <ChartCard
          title="Age bucket by region: capacity"
          callout={`APAC pipeline dominates at ${APAC_CAP_PCT.upcoming}% of regional GW; all regions show minimal mature or EOL capacity`}
          footnote="Solar capacity is overwhelmingly in pipeline or new operating state across all regions, reflecting the sector's rapid recent growth."
        >
          <StackedQuad
            bars={[
              {
                total: fmtGWnu(SOLAR_REGION_CAP.APAC),
                label: "APAC",
                segments: [
                  { pct: APAC_CAP_PCT.upcoming, color: "#333333" },
                  { pct: APAC_CAP_PCT.young,      color: "#CC0000" },
                  { pct: APAC_CAP_PCT.mature_ageing,   color: "#737373" },
                  { pct: APAC_CAP_PCT.eol, color: "#B3B3B3" },
                ],
              },
              {
                total: fmtGWnu(SOLAR_REGION_CAP.Americas),
                label: "Americas",
                segments: [
                  { pct: AMERICAS_CAP_PCT.upcoming, color: "#333333" },
                  { pct: AMERICAS_CAP_PCT.young,      color: "#CC0000" },
                  { pct: AMERICAS_CAP_PCT.mature_ageing,   color: "#737373" },
                  { pct: AMERICAS_CAP_PCT.eol, color: "#B3B3B3" },
                ],
              },
              {
                total: fmtGWnu(SOLAR_REGION_CAP.EMEA),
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
      </div>
    </div>
  );
}
