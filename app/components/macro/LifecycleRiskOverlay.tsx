"use client";

// =============================================================================
// Lifecycle phase mix chart with optional Physical Risk overlay.
//
// When toggle is OFF: shows standard Plants + Capacity sector bars in
// LIVE_SECTOR_IDS order. Capacity view drops sectors with 0 capacity
// (e.g. Cement has no capacity data in the source workbook).
//
// When toggle is ON: re-sorts by composite physical-risk DESC and renders a
// heat-coded chip column INSIDE THE SAME SVG as the bars (so the chips stay
// pixel-aligned with their corresponding bars at any container size).
// =============================================================================

import { useState } from "react";
import { useFilterStore } from "@/lib/state";
import { ALL_SECTORS, sectorBuckets, formatNum } from "@/lib/data";
import type { LiveSector } from "@/lib/data";
import { formatCapacityString } from "@/lib/capacityFormat";
import StackedShareBar from "@/app/components/charts/StackedShareBar";
import { getPhysicalRisk, riskColor, textOn } from "@/lib/physicalRisk";
import { LIFECYCLE_BUCKETS } from "@/lib/lifecycleBuckets";

const TOGGLE_RED = "#CC0000";

interface RowDatum {
  label: string;
  segments: { value: number; color: string }[];
  rightLabel: string;
  riskScore?: number; // present only in overlay mode
}

interface CardProps {
  title: string;
  insight: string;
  legend: { color: string; label: string }[];
  rightControl?: React.ReactNode;
  rows: RowDatum[];
  showRiskColumn: boolean;
  note: string;
  emptyMsg?: string;
}

// -----------------------------------------------------------------------------
// Bars-and-chips combined SVG. Geometry mirrors StackedShareBar exactly so the
// bars look identical whether the chip column is shown or not.
// -----------------------------------------------------------------------------
function LifecycleBarsAndChips({ rows, showRiskColumn, emptyMsg }: { rows: RowDatum[]; showRiskColumn: boolean; emptyMsg?: string }) {
  // Base layout numbers — match StackedShareBar
  const BAR_VIEW_W = 600;
  const padL = 130;
  const padR = 110;
  // padT raised from 16 → 36 so the chip column has room for a proper header
  // above the bars. The bars themselves render in the same relative geometry —
  // this just adds breathing space above them for the "PHYSICAL RISK" label.
  // padT raised to 44 to leave room for the two-line "PHYSICAL / RISK" header
  // above the chip column without clipping the top of the letters.
  const padT = 44;
  const padB = 32;
  // Bar dimensions made more compact (was 48/24) so all 13 sectors fit in one
  // viewport without scrolling, and so the chart looks consistent in width
  // whether one or two cards are visible side-by-side.
  const barH = 28;
  const barGap = 12;

  // Risk chip column appended to the SAME SVG when overlay is on
  // Chip column slimmed down (was 76 wide / 24 gap) — chips don't need that
  // much horizontal space for a 4-character score like "3.06".
  const CHIP_GAP = 16;        // gap between bar right-edge and chip column
  const CHIP_W   = 54;        // chip width
  const CHIP_TXT_PAD = 6;     // space between chip and the score label
  const CHIP_LABEL_W = 0;     // chip score is centered inside chip (no extra trailing label)

  const totalW = showRiskColumn ? BAR_VIEW_W + CHIP_GAP + CHIP_W + CHIP_LABEL_W : BAR_VIEW_W;

  if (!rows.length) {
    const H = 120;
    return (
      <svg viewBox={`0 0 ${totalW} ${H}`} style={{ width: "100%", display: "block" }}>
        <text x={totalW / 2} y={H / 2} textAnchor="middle" dominantBaseline="middle" fill="#9CA3AF" fontSize={13}>
          {emptyMsg ?? "No sectors selected"}
        </text>
      </svg>
    );
  }

  const chartW = BAR_VIEW_W - padL - padR;
  const H = padT + rows.length * barH + (rows.length - 1) * barGap + padB;
  const xTicks = [0, 25, 50, 75, 100];

  const chipX = BAR_VIEW_W + CHIP_GAP;

  return (
    <svg viewBox={`0 0 ${totalW} ${H}`} style={{ width: "100%", display: "block" }}>
      {/* Chip column header — "PHYSICAL" / "RISK" stacked on two lines so the
          full label fits within the chip column (54px) without overflowing
          the SVG viewBox horizontally and without getting clipped at the top. */}
      {showRiskColumn && (
        <g>
          <text
            x={chipX + CHIP_W / 2}
            y={16}
            textAnchor="middle"
            fill="#CC0000"
            fontSize={9.5}
            fontWeight={800}
            letterSpacing={0.3}
          >
            PHYSICAL
          </text>
          <text
            x={chipX + CHIP_W / 2}
            y={30}
            textAnchor="middle"
            fill="#CC0000"
            fontSize={9.5}
            fontWeight={800}
            letterSpacing={0.3}
          >
            RISK
          </text>
        </g>
      )}

      {/* X-axis ticks (bars only) */}
      {xTicks.map((pct) => {
        const x = padL + (pct / 100) * chartW;
        return (
          <g key={pct}>
            <line
              x1={x}
              y1={padT}
              x2={x}
              y2={H - padB + 4}
              stroke="#E5E7EB"
              strokeWidth={pct === 0 ? 1 : 0.5}
              strokeDasharray={pct === 0 ? "none" : "2,2"}
            />
            <text x={x} y={H - padB + 16} textAnchor="middle" fill="#9CA3AF" fontSize={11}>
              {pct}%
            </text>
          </g>
        );
      })}

      {rows.map((row, ri) => {
        const barY = padT + ri * (barH + barGap);
        let total = row.segments.reduce((s, seg) => s + seg.value, 0);
        if (total === 0) total = 1;
        let cumX = 0;

        return (
          <g key={row.label}>
            {/* Sector label */}
            <text
              x={padL - 10}
              y={barY + barH / 2}
              textAnchor="end"
              dominantBaseline="middle"
              fill="#111827"
              fontSize={14}
              fontWeight={700}
            >
              {row.label}
            </text>

            {/* Bar segments */}
            {row.segments.map((seg, si) => {
              const pct = seg.value / total;
              const segW = pct * chartW;
              const segX = padL + cumX;
              cumX += segW;

              const isLight = ["#D1D5DB", "#9DC3E6", "#F2DC8C", "#FBEFC0", "#E8C547", "#A9D18E"].includes(seg.color);
              const textFill = isLight ? "#1F2937" : "white";
              const pctLabel = Math.round(pct * 100) + "%";
              const showLabel = pct >= 0.07;

              return (
                <g key={si}>
                  <rect x={segX} y={barY} width={Math.max(segW, 0)} height={barH} fill={seg.color} />
                  {showLabel && segW > 28 && (
                    <text
                      x={segX + segW / 2}
                      y={barY + barH / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={textFill}
                      fontSize={12}
                      fontWeight={700}
                    >
                      {pctLabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Right total label */}
            <text
              x={padL + chartW + 10}
              y={barY + barH / 2}
              dominantBaseline="middle"
              fill="#111827"
              fontSize={12}
              fontWeight={700}
            >
              {row.rightLabel}
            </text>

            {/* Risk chip (same SVG, perfect alignment with bar Y) */}
            {showRiskColumn && row.riskScore != null && (() => {
              const bg = riskColor(row.riskScore);
              return (
                <g>
                  <rect x={chipX} y={barY} width={CHIP_W} height={barH} fill={bg} />
                  <text
                    x={chipX + CHIP_W / 2}
                    y={barY + barH / 2}
                    textAnchor="middle"
                    dominantBaseline="middle"
                    fill={textOn(bg)}
                    fontSize={13}
                    fontWeight={700}
                  >
                    {row.riskScore.toFixed(2)}
                  </text>
                </g>
              );
            })()}
          </g>
        );
      })}
    </svg>
  );
}

function Card({ title, insight, legend, rightControl, rows, showRiskColumn, note, emptyMsg }: CardProps) {
  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", padding: "22px 26px", display: "flex", flexDirection: "column" }}>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start", gap: 16 }}>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 6 }}>{title}</div>
          <div style={{ fontSize: 13.5, fontWeight: 600, fontStyle: "italic", color: "#CC0000", lineHeight: 1.45, marginBottom: 14 }}>
            {insight}
          </div>
        </div>
        {rightControl && <div style={{ flexShrink: 0 }}>{rightControl}</div>}
      </div>

      <div style={{ display: "flex", gap: 16, marginBottom: 8, flexWrap: "wrap" }}>
        {legend.map((l) => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 5 }}>
            <div style={{ width: 12, height: 12, background: l.color, flexShrink: 0 }} />
            <span style={{ fontSize: 13, color: "#1F2937" }}>{l.label}</span>
          </div>
        ))}
      </div>

      {/* When risk column is shown we use our combined SVG so bars + chips share coords.
          Otherwise we fall through to the shared StackedShareBar (zero behavior change).

          The SVG is capped at maxWidth: 720px so the chart proportions look the
          same regardless of whether one card is shown alone (# Plants-only or
          Capacity-only views) or two cards sit side-by-side (Both view).
          Without this cap, the single-card SVG stretches to ~2x the width of
          the two-card SVG and bars look disproportionately large. */}
      <div style={{ width: "100%", maxWidth: 720, margin: "0 auto" }}>
        {showRiskColumn ? (
          <LifecycleBarsAndChips rows={rows} showRiskColumn={true} emptyMsg={emptyMsg} />
        ) : (
          <StackedShareBar rows={rows} noDataMsg={emptyMsg} />
        )}
      </div>

      <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 10, marginTop: 10, fontSize: 11.5, color: "#6B7280" }}>{note}</div>
    </div>
  );
}

function BallToggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <label style={{ display: "inline-flex", alignItems: "center", gap: 8, cursor: "pointer", whiteSpace: "nowrap" }}>
      <span style={{ fontSize: 12, fontWeight: 700, color: on ? TOGGLE_RED : "#6B7280" }}>{label}</span>
      <span
        onClick={() => onChange(!on)}
        style={{
          width: 38,
          height: 20,
          borderRadius: 20,
          background: on ? TOGGLE_RED : "#D1D5DB",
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

// -----------------------------------------------------------------------------
// Main component
// -----------------------------------------------------------------------------
export default function LifecycleRiskOverlay() {
  const [overlay, setOverlay] = useState(false);
  const { selectedSectors, selectedRegions, view } = useFilterStore();

  let activeSectors = ALL_SECTORS.filter((s) => s.live && selectedSectors.has(s.name)) as LiveSector[];

  // Sort by composite physical risk DESC when overlay is on
  if (overlay) {
    activeSectors = [...activeSectors].sort((a, b) => {
      const aRisk = getPhysicalRisk(a.name)?.composite ?? 0;
      const bRisk = getPhysicalRisk(b.name)?.composite ?? 0;
      return bRisk - aRisk;
    });
  }

  // Build plants rows (every active sector qualifies — Cement has plant data)
  const plantRows: RowDatum[] = activeSectors.map((s) => {
    const buckets = LIFECYCLE_BUCKETS[s.name];
    const total = buckets.upcoming.plants + buckets.young.plants + buckets.mature_ageing.plants + buckets.eol.plants;
    const totalK = total >= 1000 ? formatNum(total, "k") + " plants" : `${total} plants`;
    return {
      label: s.name,
      segments: [
        { value: buckets.upcoming.plants, color: "#333333" },
        { value: buckets.young.plants,      color: "#CC0000" },
        { value: buckets.mature_ageing.plants,   color: "#737373" },
        { value: buckets.eol.plants, color: "#B3B3B3" },
      ],
      rightLabel: totalK,
      riskScore: overlay ? getPhysicalRisk(s.name)?.composite : undefined,
    };
  });

  // Build capacity rows — DROP sectors with zero capacity (e.g. Cement)
  // so we don't render an empty bar with "0 GW" placeholder.
  const capRows: RowDatum[] = [];
  for (const s of activeSectors) {
    const buckets = LIFECYCLE_BUCKETS[s.name];
    const total = buckets.upcoming.capacity + buckets.young.capacity + buckets.mature_ageing.capacity + buckets.eol.capacity;
    if (total === 0) continue; // drop zero-capacity sectors
    const totalDisplay = formatCapacityString(total, s.name);
    const row: RowDatum = {
      label: s.name,
      segments: [
        { value: buckets.upcoming.capacity, color: "#333333" },
        { value: buckets.young.capacity,      color: "#CC0000" },
        { value: buckets.mature_ageing.capacity,   color: "#737373" },
        { value: buckets.eol.capacity, color: "#B3B3B3" },
      ],
      rightLabel: totalDisplay,
    };
    if (overlay) {
      const r = getPhysicalRisk(s.name);
      if (r) row.riskScore = r.composite;
    }
    capRows.push(row);
  }

  const lcLegend = [
    { color: "#333333", label: "Upcoming" },
    { color: "#CC0000", label: "Young" },
    { color: "#737373", label: "Mature & Ageing" },
    { color: "#B3B3B3", label: "EOL" },
  ];

  const showPlants   = view === "both" || view === "plants";
  const showCapacity = view === "both" || view === "capacity";
  const cols = view === "both" ? "1fr 1fr" : "1fr";

  const baseInsightPlants   = "Solar's ~70k+ plant base is largely young (79% <21 yrs) with 21% upcoming pipeline; Hydropower's mature & ageing tail dominates with 50% of plants ≥21 years old.";
  const baseInsightCapacity = "~60% of solar GW sits in pipeline and ~30% in young operating assets (<21 yrs); hydro's mature & ageing fleet represents 31% of capacity with a long replacement cycle.";

  const togglePlants   = showPlants;
  const toggleCapacity = !showPlants && showCapacity;

  return (
    <div style={{ display: "grid", gridTemplateColumns: cols, gap: 10 }}>
      {showPlants && (
        <Card
          title="Lifecycle phase mix across sectors by # plants"
          insight={baseInsightPlants}
          legend={lcLegend}
          note="Note: Lifecycle thresholds vary by sector (e.g. Solar <21 yrs = Young; Hydro <21 yrs = Young)."
          rightControl={togglePlants ? <BallToggle on={overlay} onChange={setOverlay} label="Physical risk" /> : undefined}
          rows={plantRows}
          showRiskColumn={overlay}
        />
      )}
      {showCapacity && (
        <Card
          title="Lifecycle phase mix across sectors by capacity"
          insight={baseInsightCapacity}
          legend={lcLegend}
          note="Note: Capacity in GW; sector totals include upcoming pipeline. Sectors without capacity data are omitted."
          rightControl={toggleCapacity ? <BallToggle on={overlay} onChange={setOverlay} label="Physical risk" /> : undefined}
          rows={capRows}
          showRiskColumn={overlay}
        />
      )}
    </div>
  );
}
