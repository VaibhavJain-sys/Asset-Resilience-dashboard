"use client";

// =============================================================================
// Sector ranking by physical risk — full hazard strip + key-risks callout.
//
// User picks one metric (Composite or any of 7 hazards) from the strip.
// All sectors get re-sorted descending. When Composite is selected, each row
// also shows its "key risks" = hazards scoring above the sector's composite
// (top 3, minimum 2).
// =============================================================================

import { useState, useMemo } from "react";
import {
  PHYSICAL_RISK_DATA,
  HAZARDS,
  HAZ_LABEL,
  METRICS,
  riskColor,
  textOn,
  type Metric,
  type Hazard,
  type PhysicalRiskRow,
} from "@/lib/physicalRisk";

const C = {
  red:   "#CC0000",
  dark:  "#2E2E38",
  text:  "#1F2937",
  pure:  "#111827",
  muted: "#6B7280",
  dim:   "#9CA3AF",
  border: "#E5E7EB",
  borderFaint: "#F3F4F6",
};

function keyRisksFor(d: PhysicalRiskRow): string[] {
  const ranked = HAZARDS
    .map((h) => ({ h, v: d[h as Hazard] }))
    .sort((a, b) => b.v - a.v);
  let picked = ranked.filter((x) => x.v > d.composite);
  if (picked.length < 2) picked = ranked.slice(0, 2);
  return picked.slice(0, 3).map((x) => HAZ_LABEL[x.h as Hazard]);
}

export default function SectorRanking() {
  const [sel, setSel] = useState<Metric>("Composite");
  const key = sel === "Composite" ? "composite" : sel;

  const rows = useMemo(
    () => [...PHYSICAL_RISK_DATA].sort((a, b) => (b as any)[key] - (a as any)[key]),
    [key]
  );

  const labelW = 132;
  const barMax = 540;
  const scale = 5;

  const metricLabel = (m: Metric) => (m === "Composite" ? "Composite" : HAZ_LABEL[m as Hazard]);

  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        padding: "22px 26px",
        marginTop: 10,
      }}
    >
      {/* Title + insight */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ fontSize: 18, fontWeight: 700, color: C.pure, marginBottom: 4 }}>
          Sector ranking by physical risk
        </div>
        <div style={{ color: C.red, fontStyle: "italic", fontWeight: 600, fontSize: 13.5, lineHeight: 1.45 }}>
          Ranked by {metricLabel(sel)} score (1–5). On the composite view, each sector&apos;s key risks (its hazards above the composite) are called out; switch to a single hazard to rank on it alone.
        </div>
      </div>

      {/* Metric strip */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16, alignItems: "center" }}>
        <span style={{ fontSize: 10.5, color: C.dim, letterSpacing: 1, textTransform: "uppercase", marginRight: 4 }}>
          Rank by
        </span>
        {METRICS.map((m) => {
          const on = sel === m;
          return (
            <button
              key={m}
              onClick={() => setSel(m)}
              style={{
                background: on ? C.dark : "#FFF",
                color: on ? "#FFF" : C.muted,
                border: `1px solid ${on ? C.dark : C.border}`,
                cursor: "pointer",
                fontFamily: "inherit",
                fontSize: 11.5,
                fontWeight: on ? 700 : 500,
                padding: "5px 12px",
              }}
            >
              {metricLabel(m)}
            </button>
          );
        })}
      </div>

      {/* Bars */}
      <div>
        {rows.map((d) => {
          const v = (d as any)[key] as number;
          const col = riskColor(v);
          return (
            <div key={d.sector} style={{ display: "flex", alignItems: "center", height: 30, marginBottom: 5 }}>
              <div style={{ width: labelW, textAlign: "right", paddingRight: 10, fontSize: 12, fontWeight: 600, color: C.pure }}>
                {d.sector}
              </div>
              <div style={{ width: barMax, height: 22, background: C.borderFaint, flexShrink: 0 }}>
                <div
                  style={{
                    width: `${(v / scale) * 100}%`,
                    height: "100%",
                    background: col,
                    display: "flex",
                    alignItems: "center",
                    paddingLeft: 8,
                    minWidth: 30,
                  }}
                >
                  <span style={{ fontSize: 11, fontWeight: 700, color: textOn(col) }}>{v.toFixed(2)}</span>
                </div>
              </div>
              {sel === "Composite" && (
                <div style={{ marginLeft: 12, fontSize: 11, color: C.red, fontWeight: 600 }}>
                  <span style={{ color: C.dim, fontWeight: 500 }}>Key risks: </span>
                  {keyRisksFor(d).join(", ")}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Disclaimer — single-sentence note. Same wording used across every
          chart that visualises physical-risk scores. */}
      <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 10, marginTop: 14, fontSize: 11, color: C.muted, lineHeight: 1.55 }}>
        <strong style={{ color: C.text, fontWeight: 700 }}>Note:</strong>{" "}
        Scores are derived from the WWF Biodiversity Risk Filter Suite and are directional indicators across seven physical hazards (Water Risk, Drought, Flood, Landslide, Wildfire, Cyclone, Heat); the set is not exhaustive, and values should be read as relative signals and not as definitive risk exposure quantifications.
      </div>
    </div>
  );
}
