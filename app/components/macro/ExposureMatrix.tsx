"use client";

// =============================================================================
// Exposure matrix — bubble chart of all 13 sectors.
//
// 4 view modes selectable via the "Asset lifecycle concentration" strip:
//
//   1. "Major concentration" (default) — original categorical view. X axis has
//      3 zones (Upcoming / New / Ageing). Each sector is placed in the zone
//      matching its DOMINANT lifecycle bucket (= max of up%, new%, age%),
//      then sorted within that zone by the dominant %.
//   2. "% Upcoming" — continuous 0–100% X axis. Each sector's X position =
//      its % of plants in upcoming/pipeline.
//   3. "% New"     — same as above for % new.
//   4. "% Ageing"  — same as above for % ageing.
//
// Y axis = composite physical-risk score (1–5), rendered with a smooth
// yellow→orange→red gradient and a non-linear scale that stretches the
// data-dense middle (2.5–4.0) for visibility.
// =============================================================================

import { useState, useMemo } from "react";
import { PHYSICAL_RISK_DATA, MATRIX_DOT_COLOR } from "@/lib/physicalRisk";

const MODES = ["Major concentration", "% Upcoming", "% New", "% Ageing"] as const;
type Mode = (typeof MODES)[number];

// Continuous-mode field lookups
const CONT_FIELD: Record<Exclude<Mode, "Major concentration">, "up" | "new" | "age"> = {
  "% Upcoming": "up",
  "% New":      "new",
  "% Ageing":   "age",
};

const MODE_INSIGHT: Record<Mode, string> = {
  "Major concentration":
    "Each sector sits in its dominant lifecycle stage (X) at a composite physical-risk height (Y). LNG terminals and Coal anchor the High band (3.7–3.9, flood + cyclone driven); ~half the fleet now sits in the High band overall. Only Wind Onshore stays below 3.0. The lifecycle position points to the moment that matters: design-stage for upcoming, renewal for ageing.",
  "% Upcoming":
    "Sectors are positioned by their pipeline share. Higher on the X axis → more of the fleet is still pre-commissioning, the design-stage moment that matters. Wind — Offshore leads with ~75% upcoming; Cement and Steel have almost no pipeline.",
  "% New":
    "Sectors are positioned by their new (operational, sub-cycle) fleet share. Most heavy-industry and power sectors cluster on the right, reflecting fleets still in their first operational decade. Nuclear sits far left — most of its fleet is either pipeline or ageing.",
  "% Ageing":
    "Sectors are positioned by their ageing fleet share. Higher on the X axis → more of the fleet is past its refurbishment cycle, the renewal moment that matters. Hydropower (50%) and Cement (43%) carry the largest legacy maintenance burden.",
};

const C = {
  text: "#1F2937",
  pure: "#111827",
  muted: "#6B7280",
  dim:   "#9CA3AF",
  red:   "#CC0000",
  border: "#E5E7EB",
  borderFaint: "#F3F4F6",
  dark:  "#2E2E38",
};

const ZONES = ["Upcoming", "New", "Ageing"] as const;
type Zone = (typeof ZONES)[number];

export default function ExposureMatrix() {
  const [mode, setMode] = useState<Mode>("Major concentration");
  const isCategorical = mode === "Major concentration";

  const W = 1000, H = 600;
  const padL = 96, padR = 28, padT = 60, padB = 80;
  const plotW = W - padL - padR;
  const plotH = H - padT - padB;

  // Y axis: piecewise NON-LINEAR scale.
  // Backend scoring is still on the WWF 1..5 scale, but visually we stretch the
  // middle range (2.5..4.0) where the actual data lives across 70% of the plot
  // height, and compress the empty extremes (1..2.5 = bottom 15%, 4..5 = top 15%).
  // This gives the bubbles meaningful vertical separation without changing any
  // underlying score.
  const yScale = (s: number) => {
    const clamped = Math.max(1, Math.min(5, s));
    let frac: number; // 0 = bottom of plot, 1 = top of plot
    if (clamped <= 2.5) {
      // Bottom 15% holds scores 1.0..2.5 (compressed)
      frac = ((clamped - 1) / 1.5) * 0.15;
    } else if (clamped <= 4.0) {
      // Middle 70% holds scores 2.5..4.0 (stretched — where the data lives)
      frac = 0.15 + ((clamped - 2.5) / 1.5) * 0.70;
    } else {
      // Top 15% holds scores 4.0..5.0 (compressed)
      frac = 0.85 + ((clamped - 4.0) / 1.0) * 0.15;
    }
    return padT + (1 - frac) * plotH;
  };

  // ---- Place dots (different strategy per mode) ----
  const placed = useMemo(() => {
    if (isCategorical) {
      // Major concentration: assign each sector to its dominant bucket zone,
      // sort within zone by dominant %, evenly space across zone width.
      const zoneW = plotW / 3;
      const byZone: Record<Zone, { sector: string; comp: number; domPct: number }[]> = {
        Upcoming: [], New: [], Ageing: [],
      };
      PHYSICAL_RISK_DATA.forEach((d) => {
        const buckets: { name: Zone; pct: number }[] = [
          { name: "Upcoming", pct: d.up },
          { name: "New",      pct: d.new },
          { name: "Ageing",   pct: d.age },
        ];
        // Dominant = max of the three. Ties go to the LATER bucket in this order
        // (Upcoming, New, Ageing), which matches the user's authoritative table —
        // e.g. LNG Import (46% up = 46% new) → New.
        const dom = buckets.reduce((a, b) => (b.pct >= a.pct ? b : a));
        byZone[dom.name].push({ sector: d.sector, comp: d.composite, domPct: dom.pct });
      });

      const out: { sector: string; comp: number; x: number; y: number; tier: number; pctLabel: string }[] = [];
      ZONES.forEach((z, zi) => {
        const list = byZone[z].sort((a, b) => b.domPct - a.domPct);
        const zoneLeft = padL + zi * zoneW;
        list.forEach((m, i) => {
          const x = zoneLeft + (zoneW * (i + 1)) / (list.length + 1);
          out.push({
            sector: m.sector,
            comp: m.comp,
            x,
            y: yScale(m.comp),
            tier: i % 2,
            pctLabel: `${m.domPct}% ${z.toLowerCase()}`,
          });
        });
      });
      return out;
    }

    // Continuous mode: X = sector's % for the selected bucket
    const field = CONT_FIELD[mode];
    const xScale = (pct: number) => padL + (pct / 100) * plotW;
    const points = PHYSICAL_RISK_DATA.map((d) => ({
      sector: d.sector,
      comp: d.composite,
      pct: d[field],
    }));
    const sorted = [...points].sort((a, b) => a.pct - b.pct);
    return sorted.map((p, i) => ({
      sector: p.sector,
      comp: p.comp,
      x: xScale(p.pct),
      y: yScale(p.comp),
      tier: i % 2,
      pctLabel: `${p.pct}% ${field === "up" ? "upcoming" : field === "new" ? "new" : "ageing"}`,
    }));
  }, [mode, isCategorical, plotW, yScale]);

  // X-axis ticks for continuous modes only
  const xTicks = [0, 25, 50, 75, 100];

  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", padding: "22px 26px", marginTop: 10 }}>
      <div style={{ fontSize: 18, fontWeight: 700, color: C.pure, marginBottom: 4 }}>
        Physical-risk exposure mapped against asset lifecycle
      </div>
      <div style={{ color: C.red, fontStyle: "italic", fontWeight: 600, fontSize: 13.5, lineHeight: 1.45, marginBottom: 14 }}>
        {MODE_INSIGHT[mode]}
      </div>

      {/* Mode button strip — labelled "Asset lifecycle concentration" */}
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 16, alignItems: "center" }}>
        <span style={{ fontSize: 10.5, color: C.dim, letterSpacing: 1, textTransform: "uppercase", marginRight: 4 }}>
          Asset lifecycle concentration
        </span>
        {MODES.map((m) => {
          const on = mode === m;
          return (
            <button
              key={m}
              onClick={() => setMode(m)}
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
              {m}
            </button>
          );
        })}
      </div>

      {/* SVG wrapped in a positioned container; the wrapper reserves a left
          padding strip (paddingLeft: 36) so the rotated HTML "Physical risk →"
          label sits OUTSIDE the SVG plot area and cannot collide with band labels. */}
      <div style={{ position: "relative", paddingLeft: 36 }}>
        <div
          style={{
            position: "absolute",
            left: 0,
            top: "50%",
            width: 36,
            transform: "translateY(-50%) rotate(-90deg)",
            transformOrigin: "center",
            fontSize: 12,
            fontWeight: 700,
            color: C.pure,
            whiteSpace: "nowrap",
            pointerEvents: "none",
            letterSpacing: 0.3,
            textAlign: "center",
          }}
        >
          Physical risk →
        </div>
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
          {/* Background gradient — 9 stops for smooth low-to-high progression.
              The top is a clear red (not jarring like a fire-engine red, but
              clearly "high"), the bottom is a very pale cream (clearly "low"),
              with a warm orange-coral midrange. The extra stops eliminate any
              visible banding and give bubbles in the middle of the plot a
              meaningful colour shift as they move up or down. */}
          <defs>
            <linearGradient id="riskGradient" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%"     stopColor="#C84545" />
              <stop offset="12.5%"  stopColor="#D55E55" />
              <stop offset="25%"    stopColor="#DF7560" />
              <stop offset="37.5%"  stopColor="#E78970" />
              <stop offset="50%"    stopColor="#EDA083" />
              <stop offset="62.5%"  stopColor="#F1B897" />
              <stop offset="75%"    stopColor="#F5CDAD" />
              <stop offset="87.5%"  stopColor="#F9E0C5" />
              <stop offset="100%"   stopColor="#FCF1D7" />
            </linearGradient>
          </defs>
          <rect
            x={padL}
            y={padT}
            width={plotW}
            height={plotH}
            fill="url(#riskGradient)"
          />

          {/* Y-axis labels — only "High" (top) and "Low" (bottom). The gradient
              and bubble positions do the rest of the communication. */}
          <text
            x={padL - 12}
            y={padT + 14}
            textAnchor="end"
            fontSize={12}
            fontWeight={700}
            fill={C.text}
          >
            High
          </text>
          <text
            x={padL - 12}
            y={padT + plotH - 2}
            textAnchor="end"
            fontSize={12}
            fontWeight={700}
            fill={C.text}
          >
            Low
          </text>

          {/* Categorical: 3-zone layout */}
          {isCategorical && (
            <>
              {[1, 2].map((k) => {
                const zoneW = plotW / 3;
                return (
                  <line
                    key={k}
                    x1={padL + k * zoneW}
                    y1={padT}
                    x2={padL + k * zoneW}
                    y2={padT + plotH}
                    stroke="#FFFFFF"
                    strokeWidth={2}
                  />
                );
              })}
              {ZONES.map((z, zi) => {
                const zoneW = plotW / 3;
                return (
                  <text
                    key={z}
                    x={padL + zi * zoneW + zoneW / 2}
                    y={padT - 14}
                    textAnchor="middle"
                    fontSize={12.5}
                    fontWeight={700}
                    fill={C.pure}
                  >
                    {z}
                  </text>
                );
              })}
              <text x={padL + plotW / 2} y={H - 22} textAnchor="middle" fontSize={12} fontWeight={700} fill={C.pure}>
                Asset lifecycle &nbsp;→
              </text>
            </>
          )}

          {/* Continuous: 0–100% ticks only — no dashed gridlines crowding the plot */}
          {!isCategorical && (
            <>
              {xTicks.map((pct) => {
                const x = padL + (pct / 100) * plotW;
                const isEdge = pct === 0;
                return (
                  <g key={pct}>
                    {/* Small tick mark at the X-axis baseline (not a full gridline) */}
                    <line
                      x1={x}
                      y1={padT + plotH}
                      x2={x}
                      y2={padT + plotH + 5}
                      stroke={isEdge ? C.text : C.dim}
                      strokeWidth={isEdge ? 1.2 : 1}
                    />
                    <text x={x} y={padT + plotH + 20} textAnchor="middle" fontSize={11} fontWeight={600} fill={C.text}>
                      {pct}%
                    </text>
                  </g>
                );
              })}
              <text x={padL + plotW / 2} y={H - 22} textAnchor="middle" fontSize={12} fontWeight={700} fill={C.pure}>
                {mode} of plants &nbsp;→
              </text>
            </>
          )}

          {/* Y axis line */}
          <line x1={padL} y1={padT} x2={padL} y2={padT + plotH} stroke={C.text} strokeWidth={1.2} />
          {/* X axis line */}
          <line x1={padL} y1={padT + plotH} x2={padL + plotW} y2={padT + plotH} stroke={C.text} strokeWidth={1.2} />

          {/* Dots — labels use a 4-tier rotation (far-below, near-below, near-above, far-above)
              and a smaller font with a white stroke for legibility over the band colours. */}
          {placed.map((p, i) => {
            // Use the placement-order index so adjacent dots get different tiers.
            const tierKey = i % 4;
            const offset = (() => {
              switch (tierKey) {
                case 0: return 22;   // below, near
                case 1: return -18;  // above, near
                case 2: return 38;   // below, far
                case 3: return -32;  // above, far
                default: return 22;
              }
            })();
            const labelY = p.y + offset;
            // Draw a faint connector line for "far" tiers so reader can trace dot↔label
            const showConnector = Math.abs(offset) > 25;
            const isAbove = offset < 0;
            return (
              <g key={p.sector}>
                <title>{`${p.sector} — composite ${p.comp.toFixed(2)} · ${p.pctLabel}`}</title>
                {showConnector && (
                  <line
                    x1={p.x}
                    y1={isAbove ? p.y - 9 : p.y + 9}
                    x2={p.x}
                    y2={isAbove ? labelY + 6 : labelY - 10}
                    stroke={C.dim}
                    strokeWidth={0.75}
                  />
                )}
                <circle cx={p.x} cy={p.y} r={8.5} fill={MATRIX_DOT_COLOR} />
                <text
                  x={p.x}
                  y={labelY}
                  textAnchor="middle"
                  fontSize={9}
                  fontWeight={600}
                  fill={C.pure}
                  stroke="#FFFFFF"
                  strokeWidth={3}
                  paintOrder="stroke"
                >
                  {p.sector}
                </text>
              </g>
            );
          })}

          {/* (No top-legend chips. The yellow→red background gradient combined
              with the inline "Low" / "High" Y-axis labels self-explains the
              risk direction; per-bubble scores remain available on hover.) */}
        </svg>
      </div>

      <div style={{ marginTop: 10, fontSize: 11, color: C.dim, lineHeight: 1.5 }}>
        {isCategorical
          ? "X position = sector's dominant lifecycle bucket (largest of % Upcoming / % New / % Ageing), ordered within each zone by that share. Y = composite physical-risk score (WWF Biodiversity Risk Filter 1–5 scale, visually scaled to stretch the populated 2.5–4.0 range)."
          : "X position = sector's % of plants in the selected lifecycle bucket (continuous 0–100%). Y = composite physical-risk score (WWF Biodiversity Risk Filter 1–5 scale, visually scaled to stretch the populated 2.5–4.0 range)."}
        {" "}Hover a dot for its detail.
      </div>

      {/* Disclaimer — single-sentence note. Same wording used across every
          chart that visualises physical-risk scores. */}
      <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 10, marginTop: 12, fontSize: 11, color: C.muted, lineHeight: 1.55 }}>
        <strong style={{ color: C.text, fontWeight: 700 }}>Note:</strong>{" "}
        Scores are derived from the WWF Biodiversity Risk Filter Suite and are directional indicators across seven physical hazards (Water Risk, Drought, Flood, Landslide, Wildfire, Cyclone, Heat); the set is not exhaustive, and values should be read as relative signals and not as definitive risk exposure quantifications.
      </div>
    </div>
  );
}
