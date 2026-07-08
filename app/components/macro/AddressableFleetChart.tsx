"use client";

// Stacked vertical bar chart: "Refurbishment Plant share"
// One bar per live sector, each with two segments:
//   - light red (top): plants due for refurb in selected window (5yr or 10yr)
//   - dark red (bottom): upcoming pipeline (pre-commissioning)
// Bars are sorted by total addressable share (refurb + pipeline) descending,
// recomputed each time the user toggles between 5yr and 10yr windows.
//
// Refurb counts come from lib/refurbCounts (sourced directly from each
// sector's Excel "Refurbishment timeline" sheet, sections 3 and 5).
// Sector display names and refurb-cycle years still come from lib/sectors.

import { useState } from "react";
import { SECTOR_DATA, LIVE_SECTOR_IDS } from "@/lib/sectors";
import { REFURB_COUNTS, type RefurbWindow } from "@/lib/refurbCounts";

interface SectorBar {
  label: string;
  plants: number;        // total in scope
  refurbPct: number;     // active-window refurb %
  pipelinePct: number;   // pipeline % (same for both windows)
  avgCycle: string;      // refurb cycle years label
}

const UPCOMING_PIPELINE = "#333333"; // Bain A1 dark grey
const REFURB_WINDOW     = "#CC0000"; // Bain Red

// Geometry — sized to fit ~13 bars at a readable scale.
const W       = 1300;
const H       = 540;
const padL    = 110;
const padR    = 24;
const padT    = 56;
const padB    = 110;
const chartW  = W - padL - padR;
const chartH  = H - padT - padB;

const Y_TICKS = [0, 25, 50, 75, 100];

const fmtPlants = (n: number) =>
  n >= 1000
    ? `~${(n / 1000).toLocaleString("en-US", { minimumFractionDigits: 1, maximumFractionDigits: 1 })}k`
    : `~${n}`;

// Build chart data from refurb counts + lifecycle metadata. Sort by
// (refurbPct + pipelinePct) descending — the most-addressable sectors leftmost.
function buildData(window: RefurbWindow): SectorBar[] {
  return LIVE_SECTOR_IDS
    .map((id) => {
      const s = SECTOR_DATA[id];
      const counts = REFURB_COUNTS[s.name];
      if (!counts || counts.total === 0) return null;
      const refurbCount = window === "10yr" ? counts.refurb_10yr : counts.refurb_5yr;
      const refurbPct   = Math.round((refurbCount     / counts.total) * 100);
      const pipelinePct = Math.round((counts.pipeline / counts.total) * 100);
      return {
        label:        s.name,
        plants:       counts.total,
        refurbPct,
        pipelinePct,
        avgCycle:     `${s.lifecycle.refurbCycleYears} yrs`,
      } as SectorBar;
    })
    .filter((d): d is SectorBar => d !== null)
    .sort((a, b) => (b.refurbPct + b.pipelinePct) - (a.refurbPct + a.pipelinePct));
}

interface AddressableFleetChartProps {
  view?: "both" | "capacity" | "plants";
}

export default function AddressableFleetChart({ view = "both" }: AddressableFleetChartProps) {
  const [window, setWindow] = useState<RefurbWindow>("10yr");

  if (view === "capacity") return null;

  const DATA   = buildData(window);
  const nBars  = DATA.length;
  const groupW = chartW / nBars;
  const barW   = Math.min(64, groupW * 0.55);

  // Adapts to the active window
  const windowLabel = window === "10yr" ? "2026–36" : "2026–31";
  const windowDescriptor = window === "10yr" ? "next decade" : "next five years";

  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", padding: "16px 20px", margin: "8px 0" }}>
      {/* Title + toggle row */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 12, marginBottom: 6 }}>
        <div style={{ fontSize: 16, fontWeight: 700, color: "#111827" }}>
          Refurbishment Plant share
        </div>

        {/* Year-range toggle — matches the Both/Capacity/# Plants style.
            Labels show the exact ranges (2026–2031 / 2026–2036) since "5 yrs"
            and "10 yrs" weren't a perfect fit for the inclusive year spans. */}
        <div style={{ display: "flex", border: "1px solid #E5E7EB", borderRadius: 4, overflow: "hidden", fontSize: 13 }}>
          {(["5yr", "10yr"] as RefurbWindow[]).map((w) => {
            const active = window === w;
            return (
              <button
                key={w}
                onClick={() => setWindow(w)}
                style={{
                  padding: "4px 12px",
                  background: active ? "#CC0000" : "#FFFFFF",
                  color:      active ? "#FFFFFF" : "#1F2937",
                  border:     "none",
                  cursor:     "pointer",
                  fontWeight: active ? 700 : 500,
                  fontSize:   13,
                  fontFamily: "inherit",
                }}
              >
                {w === "5yr" ? "5 yrs" : "10 yrs"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Subtitle */}
      <div style={{ fontSize: 13.5, fontWeight: 600, fontStyle: "italic", color: "#CC0000", lineHeight: 1.45, marginBottom: 10 }}>
        Sectors with shorter refurb cycles and large pipelines have the highest share of plants addressable in the {windowDescriptor}.
      </div>

      {/* Legend — window label adapts to toggle */}
      <div style={{ display: "flex", gap: 16, marginBottom: 8, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 12, height: 12, background: REFURB_WINDOW, border: "1px solid #E5E7EB", flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: "#1F2937" }}>Refurbishment window {windowLabel}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 5 }}>
          <div style={{ width: 12, height: 12, background: UPCOMING_PIPELINE, flexShrink: 0 }} />
          <span style={{ fontSize: 13, color: "#1F2937" }}>Upcoming pipeline</span>
        </div>
      </div>

      {/* Chart */}
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
        {/* Y-axis gridlines & tick labels */}
        {Y_TICKS.map((pct) => {
          const y = padT + chartH - (pct / 100) * chartH;
          return (
            <g key={pct}>
              <line
                x1={padL}
                y1={y}
                x2={W - padR}
                y2={y}
                stroke={pct === 0 ? "#9CA3AF" : "#E5E7EB"}
                strokeWidth={pct === 0 ? 1 : 0.5}
                strokeDasharray={pct === 0 ? "none" : "2,2"}
              />
              <text x={padL - 16} y={y} textAnchor="end" dominantBaseline="middle" fill="#9CA3AF" fontSize="13">
                {pct}%
              </text>
            </g>
          );
        })}

        {/* Bars */}
        {DATA.map((d, i) => {
          const cx     = padL + i * groupW + groupW / 2;
          const barX   = cx - barW / 2;
          const totalH = chartH;

          const refurbH   = (d.refurbPct   / 100) * totalH;
          const pipelineH = (d.pipelinePct / 100) * totalH;
          const stackedH  = refurbH + pipelineH;

          const baseY     = padT + chartH;
          const pipelineY = baseY - pipelineH;
          const refurbY   = pipelineY - refurbH;

          // Label visibility tiers — small segments still get a label,
          // just at a slightly smaller font so it fits inside the rectangle.
          // Previous 6% threshold hid Hydropower 5%, Nuclear 2%, LNG 3%, etc.
          const refurbFontSize   = refurbH   >= chartH * 0.06 ? 12 : (refurbH   >= chartH * 0.03 ? 10 : 9);
          const pipelineFontSize = pipelineH >= chartH * 0.06 ? 12 : (pipelineH >= chartH * 0.03 ? 10 : 9);
          const showRefurbLabel   = d.refurbPct   >= 2 && refurbH   >= chartH * 0.02;
          const showPipelineLabel = d.pipelinePct >= 2 && pipelineH >= chartH * 0.02;

          return (
            <g key={d.label}>
              {/* Plant count above bar */}
              <text x={cx} y={padT + chartH - stackedH - 14} textAnchor="middle" fill="#374151" fontSize="12" fontWeight="600">
                {fmtPlants(d.plants)}
              </text>

              {/* Refurbishment window (top segment) — Bain Red */}
              <rect x={barX} y={refurbY} width={barW} height={refurbH} fill={REFURB_WINDOW} />
              {showRefurbLabel && (
                <text x={cx} y={refurbY + refurbH / 2} textAnchor="middle" dominantBaseline="middle" fill="#FFFFFF" fontSize={refurbFontSize} fontWeight="700">
                  {d.refurbPct}%
                </text>
              )}

              {/* Upcoming pipeline (bottom segment) — Bain A1 dark grey */}
              <rect x={barX} y={pipelineY} width={barW} height={pipelineH} fill={UPCOMING_PIPELINE} />
              {showPipelineLabel && (
                <text x={cx} y={pipelineY + pipelineH / 2} textAnchor="middle" dominantBaseline="middle" fill="#FFFFFF" fontSize={pipelineFontSize} fontWeight="700">
                  {d.pipelinePct}%
                </text>
              )}

              {/* Sector label — rotated so 13 labels fit without overlap */}
              <text
                x={cx}
                y={baseY + 14}
                textAnchor="end"
                fill="#111827"
                fontSize="12"
                fontWeight="700"
                transform={`rotate(-35, ${cx}, ${baseY + 14})`}
              >
                {d.label}
              </text>
            </g>
          );
        })}

        {/* Y-axis title */}
        <text
          x={0}
          y={0}
          transform={`translate(36, ${padT + chartH / 2}) rotate(-90)`}
          textAnchor="middle"
          fill="#6B7280"
          fontSize="13"
        >
          % of in-scope plants
        </text>
      </svg>

      {/* Standalone reference table — 2 rows × 14 columns (row header + 13 sectors).
          Row 1: row-header cell "Sectors" + sector names. Row 2: row-header
          cell "Refurb cycle" + refurb-cycle years.
          The 13 data columns align with the SVG bar positions (padL/W = 8.46%
          left, padR/W = 1.85% right). */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: `${(padL / W) * 100}% repeat(13, 1fr) ${(padR / W) * 100}%`,
          marginTop: 8,
          border: "1px solid #E5E7EB",
          borderRadius: 2,
          overflow: "hidden",
          background: "#FAFAFA",
        }}
      >
        {/* Row 1 — row-header cell + sector names */}
        <div
          style={{
            padding: "6px 4px",
            fontSize: 9,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "#6B7280",
            textAlign: "center",
            background: "#F3F4F6",
            borderRight: "1px solid #E5E7EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Sectors
        </div>
        {DATA.map((d) => (
          <div
            key={`name-${d.label}`}
            style={{
              padding: "6px 3px",
              fontSize: 9.5,
              fontWeight: 700,
              color: "#111827",
              textAlign: "center",
              lineHeight: 1.2,
              borderRight: "1px solid #F0F0F0",
              background: "#FFFFFF",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {d.label}
          </div>
        ))}
        <div style={{ background: "#FFFFFF" }} /> {/* right spacer */}

        {/* Row 2 — row-header cell + refurb cycle years */}
        <div
          style={{
            padding: "6px 4px",
            fontSize: 9,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.06em",
            color: "#6B7280",
            textAlign: "center",
            background: "#F3F4F6",
            borderRight: "1px solid #E5E7EB",
            borderTop: "1px solid #E5E7EB",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
          }}
        >
          Refurb cycle
        </div>
        {DATA.map((d) => (
          <div
            key={`cycle-${d.label}`}
            style={{
              padding: "6px 3px",
              fontSize: 10.5,
              fontWeight: 700,
              color: "#CC0000",
              textAlign: "center",
              borderRight: "1px solid #F0F0F0",
              borderTop: "1px solid #E5E7EB",
              background: "#FAFAFA",
            }}
          >
            {d.avgCycle}
          </div>
        ))}
        <div style={{ background: "#FAFAFA", borderTop: "1px solid #E5E7EB" }} /> {/* right spacer */}
      </div>

      {/* Source note */}
      <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 10, marginTop: 10, fontSize: 11.5, color: "#6B7280" }}>
        <strong>Source:</strong> Global Energy Monitor. Refurb-due counts are distinct plants with at least one refurb event in the selected window (cycle-based, capped at useful life).
      </div>
    </div>
  );
}
