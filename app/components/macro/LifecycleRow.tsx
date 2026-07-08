"use client";

import { useFilterStore } from "@/lib/state";
import { ALL_SECTORS, sectorBuckets, formatNum } from "@/lib/data";
import type { LiveSector } from "@/lib/data";
import StackedShareBar from "@/app/components/charts/StackedShareBar";

interface CardProps {
  title: string;
  insight: string;
  legend: { color: string; label: string }[];
  children: React.ReactNode;
  note: string;
}

function Card({ title, insight, legend, children, note }: CardProps) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        padding: "22px 26px",
        display: "flex",
        flexDirection: "column",
      }}
    >
      <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13.5, fontWeight: 600, fontStyle: "italic", color: "#CC0000", lineHeight: 1.45, marginBottom: 14 }}>
        {insight}
      </div>
      {/* Legend */}
      <div style={{ display: "flex", gap: 16, marginBottom: 8, flexWrap: "wrap" }}>
        {legend.map((l) => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 12, height: 12, background: l.color, flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: "#1F2937" }}>{l.label}</span>
          </div>
        ))}
      </div>
      {children}
      <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 10, marginTop: 10, fontSize: 11.5, color: "#6B7280" }}>{note}</div>
    </div>
  );
}

export default function LifecycleRow() {
  const { selectedSectors, selectedRegions, view } = useFilterStore();

  const activeSectors = ALL_SECTORS.filter(
    (s) => s.live && selectedSectors.has(s.name)
  ) as LiveSector[];

  // Build rows for plants chart
  const plantRows = activeSectors.map((s) => {
    const b = sectorBuckets(s, "lifecycle", "plants", selectedRegions) as { upcoming: number; new: number; mid: number; ageing: number };
    const total = b.upcoming + b.new + b.mid + b.ageing;
    const totalK = total >= 1000 ? formatNum(total, "k") + " plants" : `${total} plants`;
    return {
      label: s.name,
      segments: [
        { value: b.upcoming, color: "#CC0000" },
        { value: b.new, color: "#2E2E38" },
        { value: b.mid + b.ageing, color: "#6B7280" },
      ],
      rightLabel: totalK,
    };
  });

  // Build rows for capacity chart
  const capRows = activeSectors.map((s) => {
    const b = sectorBuckets(s, "lifecycle", "capacity", selectedRegions) as { upcoming: number; new: number; mid: number; ageing: number };
    const total = b.upcoming + b.new + b.mid + b.ageing;
    const totalGW = Math.round(total / 1000).toLocaleString("en-US") + " GW";
    return {
      label: s.name,
      segments: [
        { value: b.upcoming, color: "#CC0000" },
        { value: b.new, color: "#2E2E38" },
        { value: b.mid + b.ageing, color: "#6B7280" },
      ],
      rightLabel: totalGW,
    };
  });

  const lcLegend = [
    { color: "#CC0000", label: "Upcoming" },
    { color: "#2E2E38", label: "New" },
    { color: "#6B7280", label: "Ageing" },
  ];

  const showPlants = view === "both" || view === "plants";
  const showCapacity = view === "both" || view === "capacity";
  const cols = view === "both" ? "1fr 1fr" : "1fr";

  return (
    <div style={{ display: "grid", gridTemplateColumns: cols, gap: 10 }}>
      {showPlants && (
        <Card
          title="Lifecycle phase mix across sectors by # plants"
          insight="Solar's 93k+ plant base is largely new (62% <10 yrs) with 21% upcoming pipeline; Hydropower's ageing tail dominates with 50% of plants over 25 years old."
          legend={lcLegend}
          note="Note: Lifecycle thresholds — Solar <10 / >10 yrs; Hydro <25 / >25 yrs."
        >
          <StackedShareBar rows={plantRows} noDataMsg="No sectors selected" />
        </Card>
      )}
      {showCapacity && (
        <Card
          title="Lifecycle phase mix across sectors by capacity"
          insight="67% of solar GW sits in pipeline and 29% in new operating assets (<10 yrs); hydro's ageing fleet represents 31% of capacity with a long replacement cycle."
          legend={lcLegend}
          note="Note: Capacity in GW; sector totals include upcoming pipeline. Solar <10 / >10 yrs; Hydro <25 / >25 yrs."
        >
          <StackedShareBar rows={capRows} noDataMsg="No sectors selected" />
        </Card>
      )}
    </div>
  );
}
