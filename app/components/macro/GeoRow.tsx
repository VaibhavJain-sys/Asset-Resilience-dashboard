"use client";

import { useFilterStore } from "@/lib/state";
import { ALL_SECTORS, sectorRegionSplit } from "@/lib/data";
import type { LiveSector, Region } from "@/lib/data";
import { formatCapacityString } from "@/lib/capacityFormat";
import StackedShareBar from "@/app/components/charts/StackedShareBar";

interface CardProps {
  title: string;
  insight: string;
  legend: { color: string; label: string }[];
  children: React.ReactNode;
  note?: string;
}

function Card({ title, insight, legend, children, note }: CardProps) {
  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", padding: "22px 26px", display: "flex", flexDirection: "column" }}>
      <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 6 }}>{title}</div>
      <div style={{ fontSize: 13.5, fontWeight: 600, fontStyle: "italic", color: "#CC0000", lineHeight: 1.45, marginBottom: 14 }}>
        {insight}
      </div>
      <div style={{ display: "flex", gap: 16, marginBottom: 8, flexWrap: "wrap" }}>
        {legend.map((l) => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 12, height: 12, background: l.color, flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: "#1F2937" }}>{l.label}</span>
          </div>
        ))}
      </div>
      {/* Cap the chart at 720px and center it. Keeps bars at a consistent size
          whether one card (Plants-only / Capacity-only) or two (Both) are visible. */}
      <div style={{ width: "100%", maxWidth: 720, margin: "0 auto" }}>
        {children}
      </div>
      {note && <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 10, marginTop: 10, fontSize: 11.5, color: "#6B7280" }}>{note}</div>}
    </div>
  );
}

const REGION_ORDER: Region[] = ["Americas", "APAC", "EMEA"];
const REGION_COLORS: Record<Region, string> = {
  Americas: "#9DC3E6",
  APAC: "#1F4E79",
  EMEA: "#5B9BD5",
};

export default function GeoRow() {
  const { selectedSectors, selectedRegions, view } = useFilterStore();

  const activeSectors = ALL_SECTORS.filter(
    (s) => s.live && selectedSectors.has(s.name)
  ) as LiveSector[];

  const plantRows = activeSectors.map((s) => {
    const split = sectorRegionSplit(s, "plants", selectedRegions);
    const total = REGION_ORDER.reduce((acc, r) => acc + (selectedRegions.has(r) ? split[r] : 0), 0);
    const totalK = total >= 1000
      ? (total / 1000).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 }) + "k plants"
      : `${total} plants`;
    return {
      label: s.name,
      segments: REGION_ORDER.filter(r => selectedRegions.has(r)).map((r) => ({
        value: split[r],
        color: REGION_COLORS[r],
      })),
      rightLabel: totalK,
    };
  });

  const capRows = activeSectors
    .map((s) => {
      const split = sectorRegionSplit(s, "capacity", selectedRegions);
      const total = REGION_ORDER.reduce((acc, r) => acc + (selectedRegions.has(r) ? split[r] : 0), 0);
      if (total === 0) return null; // drop sectors with no capacity data (e.g. Cement)
      const totalGW = formatCapacityString(total, s.name);
      return {
        label: s.name,
        segments: REGION_ORDER.filter(r => selectedRegions.has(r)).map((r) => ({
          value: split[r],
          color: REGION_COLORS[r],
        })),
        rightLabel: totalGW,
      };
    })
    .filter((r): r is { label: string; segments: { value: number; color: string }[]; rightLabel: string } => r !== null);

  const geoLegend = REGION_ORDER.map((r) => ({ color: REGION_COLORS[r], label: r }));
  const showPlants = view === "both" || view === "plants";
  const showCapacity = view === "both" || view === "capacity";
  const cols = view === "both" ? "1fr 1fr" : "1fr";

  return (
    <div style={{ display: "grid", gridTemplateColumns: cols, gap: 10 }}>
      {showPlants && (
        <Card
          title="Geographic composition across sectors by # plants"
          insight="EMEA holds the largest solar plant footprint (42% of plants), while APAC concentrates hydropower with 47% of plants."
          legend={geoLegend}
        >
          <StackedShareBar rows={plantRows} noDataMsg="No sectors selected" />
        </Card>
      )}
      {showCapacity && (
        <Card
          title="Geographic composition across sectors by capacity"
          insight="APAC commands 58% of solar capacity and 63% of hydro capacity by GW, reflecting both larger asset sizes and concentrated pipeline."
          legend={geoLegend}
        >
          <StackedShareBar rows={capRows} noDataMsg="No sectors selected" />
        </Card>
      )}
    </div>
  );
}
