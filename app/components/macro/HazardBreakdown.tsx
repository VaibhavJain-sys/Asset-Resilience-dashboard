"use client";

// =============================================================================
// Hazard breakdown for a single sector — used inside each sector deep-dive.
//
// Shows all 7 hazards as horizontal heat-colored bars, sorted descending by
// score. A vertical composite line (toggleable) marks the sector's average;
// hazards to the right of the line are the sector's defining exposures.
//
// No sector tab strip — the sector is fixed by the deep-dive page context.
// =============================================================================

import { useState } from "react";
import {
  HAZARDS,
  HAZ_LABEL,
  getPhysicalRisk,
  riskColor,
  textOn,
  type Hazard,
} from "@/lib/physicalRisk";

const C = {
  red:    "#CC0000",
  text:   "#1F2937",
  pure:   "#111827",
  muted:  "#6B7280",
  dim:    "#9CA3AF",
  borderFaint: "#F3F4F6",
};

interface HazardBreakdownProps {
  sectorName: string; // must match a sector in PHYSICAL_RISK_DATA
}

function BallToggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", whiteSpace: "nowrap" }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: on ? C.red : C.muted }}>{label}</span>
      <span
        onClick={() => onChange(!on)}
        style={{
          width: 38,
          height: 20,
          borderRadius: 20,
          background: on ? C.red : "#D1D5DB",
          position: "relative",
          transition: "background .15s",
          flexShrink: 0,
        }}
      >
        <span
          style={{
            position: "absolute",
            top: 2,
            left: on ? 20 : 2,
            width: 16,
            height: 16,
            borderRadius: "50%",
            background: "#FFF",
            transition: "left .15s",
            boxShadow: "0 1px 2px rgba(0,0,0,.25)",
          }}
        />
      </span>
    </label>
  );
}

export default function HazardBreakdown({ sectorName }: HazardBreakdownProps) {
  const [showComp, setShowComp] = useState(true);
  const d = getPhysicalRisk(sectorName);

  if (!d) {
    // Gracefully degrade — sector not in physical-risk dataset
    return null;
  }

  const rows = HAZARDS
    .map((h) => ({ h, v: d[h as Hazard] }))
    .sort((a, b) => b.v - a.v);

  const labelW = 96;
  const barMax = 560;
  const scale = 5;
  const rowH = 30;
  const rowGap = 5;
  const compX = (d.composite / scale) * barMax;
  const barsHeight = rows.length * (rowH + rowGap) - rowGap;

  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        padding: "22px 26px",
        marginTop: 10,
      }}
    >
      {/* Title + insight + toggle */}
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16, marginBottom: 18 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: C.pure, marginBottom: 4 }}>
            Hazard breakdown: {sectorName}
          </div>
          <div style={{ color: C.red, fontStyle: "italic", fontWeight: 600, fontSize: 13.5, lineHeight: 1.45 }}>
            Each bar is {sectorName}&apos;s mean score on one hazard (1–5). The composite ({d.composite.toFixed(2)}) is the average of the sector&apos;s three highest hazards — the dominant exposures driving overall risk.
          </div>
        </div>
        <div style={{ flexShrink: 0 }}>
          <BallToggle on={showComp} onChange={setShowComp} label="Composite line" />
        </div>
      </div>

      {/* Bars block — composite line spans only the bars */}
      <div style={{ position: "relative" }}>
        {rows.map(({ h, v }) => {
          const col = riskColor(v);
          return (
            <div key={h} style={{ display: "flex", alignItems: "center", height: rowH, marginBottom: rowGap }}>
              <div style={{ width: labelW, textAlign: "right", paddingRight: 10, fontSize: 12, fontWeight: 600, color: C.pure }}>
                {HAZ_LABEL[h as Hazard]}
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
                  }}
                >
                  <span style={{ fontSize: 11, fontWeight: 700, color: textOn(col) }}>
                    {v.toFixed(2)}
                  </span>
                </div>
              </div>
            </div>
          );
        })}
        {showComp && (
          <div
            style={{
              position: "absolute",
              top: 0,
              height: barsHeight,
              left: labelW + compX - 1,
              width: 2,
              background: "#000",
              pointerEvents: "none",
            }}
          />
        )}
      </div>

      {/* Marker + label, centred exactly on the line */}
      {showComp && (
        <div style={{ position: "relative", marginLeft: labelW, height: 28, marginTop: 4 }}>
          <span
            style={{
              position: "absolute",
              left: compX,
              transform: "translateX(-50%)",
              fontSize: 11,
              fontWeight: 700,
              color: "#000",
              whiteSpace: "nowrap",
              textAlign: "center",
              lineHeight: 1.15,
            }}
          >
            ▲
            <br />
            <span style={{ fontSize: 10 }}>composite {d.composite.toFixed(2)}</span>
          </span>
        </div>
      )}

      {/* Disclaimer — single-sentence note. Same wording used across every
          chart that visualises physical-risk scores. */}
      <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 10, marginTop: 14, fontSize: 11, color: C.muted, lineHeight: 1.55 }}>
        <strong style={{ color: C.text, fontWeight: 700 }}>Note:</strong>{" "}
        Scores are derived from the WWF Biodiversity Risk Filter Suite and are directional indicators across seven physical hazards (Water Risk, Drought, Flood, Landslide, Wildfire, Cyclone, Heat); the set is not exhaustive, and values should be read as relative signals and not as definitive risk exposure quantifications.
      </div>
    </div>
  );
}
