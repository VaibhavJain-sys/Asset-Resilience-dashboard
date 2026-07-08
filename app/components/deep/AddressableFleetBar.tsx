"use client";

import { useState } from "react";
import { ChartCard } from "@/app/components/deep/DeepComponents";
import { REFURB_COUNTS, type RefurbWindow } from "@/lib/refurbCounts";

interface Props {
  sector: string;       // sector display name (must match a key in REFURB_COUNTS)
  plants: string;       // pre-formatted plant count, e.g. "~3,557 plants"
  avgCycle: string;     // pre-formatted cycle string, e.g. "12 yrs"
}

const UPCOMING_PIPELINE = "#333333"; // Bain A1 dark grey
const REFURB_WINDOW     = "#CC0000"; // Bain Red
const LOCKED_IN_BG      = "#F5F5F5"; // Very light (unaddressable space)

// Build a sector-specific insight + footnote from the actual numbers.
// Generic template so all 13 sectors get a coherent caption with their
// own percentages — no more hardcoded "hydropower" stub appearing on
// every page.
function buildCaption(sector: string, refurbPct: number, pipelinePct: number, window: RefurbWindow, cycle: string) {
  const lockedPct = Math.max(0, 100 - refurbPct - pipelinePct);
  const endYear = window === "10yr" ? "2036" : "2031";
  const windowDescriptor = window === "10yr" ? "by 2036" : "by 2031";
  const totalAddressable = refurbPct + pipelinePct;
  const sectorLower = sector === "LNG Export" || sector === "LNG Import"
    ? sector
    : sector.replace(/^Wind — /, "Wind ");

  // Two flavours: "addressable-led" when most of the fleet is in scope,
  // "locked-in-led" when most of the fleet is locked-in by a long cycle.
  let callout: string;
  if (totalAddressable >= 60) {
    callout = `${totalAddressable}% of ${sectorLower} plants are in scope ${windowDescriptor} — ${refurbPct}% due for refurbishment plus ${pipelinePct}% in the upcoming pipeline.`;
  } else if (lockedPct >= 60) {
    callout = `Only ${refurbPct}% of ${sectorLower} plants are up for refurbishment ${windowDescriptor}; the rest of the fleet (${lockedPct}%) is locked-in by its ${cycle} cycle.`;
  } else {
    callout = `${refurbPct}% of ${sectorLower} plants are up for refurbishment ${windowDescriptor}, with ${pipelinePct}% more in the upcoming pipeline.`;
  }

  const footnote = `Refurb-due counts are distinct plants with ≥1 refurb event in the ${window === "10yr" ? "2026–2036" : "2026–2031"} window (cycle-based, capped at useful life).`;
  return { callout, footnote };
}

export default function AddressableFleetBar({ sector, plants, avgCycle }: Props) {
  const [window, setWindow] = useState<RefurbWindow>("10yr");

  const counts = REFURB_COUNTS[sector];
  // Fallback if a sector name doesn't match the lookup (shouldn't happen
  // for the 13 live sectors, but keep the bar safe under any misconfig).
  const refurbPct   = counts ? Math.round(((window === "10yr" ? counts.refurb_10yr : counts.refurb_5yr) / counts.total) * 100) : 0;
  const pipelinePct = counts ? Math.round((counts.pipeline / counts.total) * 100) : 0;
  const remainingPct = Math.max(0, 100 - refurbPct - pipelinePct);

  const { callout, footnote } = buildCaption(sector, refurbPct, pipelinePct, window, avgCycle);
  const windowLabel = window === "10yr" ? "2026\u20132036" : "2026\u20132031";

  return (
    <ChartCard
      title={`${sector} addressable fleet share`}
      callout={callout}
      footnote={footnote}
    >
      {/* Header row — avg cycle badge on the left, year-range toggle on the right */}
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 8, marginBottom: 12, flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <span style={{ fontSize: 11, color: "#6B7280" }}>Avg. refurbishment cycle:</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#111827", background: "#F3F4F6", borderRadius: 4, padding: "1px 7px" }}>
            {avgCycle}
          </span>
        </div>
        {/* Year-range toggle — matches the cross-sector chart styling */}
        <div style={{ display: "flex", border: "1px solid #E5E7EB", borderRadius: 4, overflow: "hidden", fontSize: 11 }}>
          {(["5yr", "10yr"] as RefurbWindow[]).map((w) => {
            const active = window === w;
            return (
              <button
                key={w}
                onClick={() => setWindow(w)}
                style={{
                  padding: "3px 8px",
                  background: active ? "#CC0000" : "#FFFFFF",
                  color:      active ? "#FFFFFF" : "#1F2937",
                  border:     "none",
                  cursor:     "pointer",
                  fontWeight: active ? 700 : 500,
                  fontSize:   11,
                  fontFamily: "inherit",
                }}
              >
                {w === "5yr" ? "5 yrs" : "10 yrs"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Bar — same 80×200 footprint as before */}
      <div style={{ display: "flex", justifyContent: "center", marginBottom: 12 }}>
        <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          {/* Plant count above bar */}
          <span style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{plants}</span>

          {/* Stacked bar */}
          <div style={{ width: 80, height: 200, display: "flex", flexDirection: "column", overflow: "hidden" }}>
            {/* Empty/locked-in space at top */}
            {remainingPct > 0 && (
              <div style={{ height: `${remainingPct}%`, background: LOCKED_IN_BG, border: "1px solid #E5E7EB", borderBottom: "none", display: "flex", alignItems: "center", justifyContent: "center" }}>
                {remainingPct >= 7 && (
                  <span style={{ fontSize: 10, fontWeight: 600, color: "#9CA3AF" }}>{remainingPct}% locked-in</span>
                )}
              </div>
            )}
            {/* Refurbishment window — Bain Red */}
            {refurbPct > 0 && (
              <div style={{
                height: `${refurbPct}%`,
                background: REFURB_WINDOW,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {refurbPct >= 4 && (
                  <span style={{ fontSize: refurbPct >= 8 ? 11 : 9.5, fontWeight: 700, color: "#FFFFFF" }}>{refurbPct}%</span>
                )}
              </div>
            )}
            {/* Upcoming pipeline — Bain A1 dark grey */}
            {pipelinePct > 0 && (
              <div style={{
                height: `${pipelinePct}%`,
                background: UPCOMING_PIPELINE,
                display: "flex", alignItems: "center", justifyContent: "center",
              }}>
                {pipelinePct >= 4 && (
                  <span style={{ fontSize: pipelinePct >= 8 ? 11 : 9.5, fontWeight: 700, color: "#FFFFFF" }}>{pipelinePct}%</span>
                )}
              </div>
            )}
          </div>

          {/* Sector label + cycle below bar */}
          <span style={{ fontSize: 11, fontWeight: 700, color: "#111827" }}>{sector}</span>
          <span style={{ fontSize: 11, color: "#6B7280" }}>{avgCycle}</span>
        </div>
      </div>

      {/* Legend — window label adapts to the active toggle */}
      <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 10, height: 10, background: REFURB_WINDOW, border: "1px solid #E5E7EB", flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: "#1F2937" }}>Refurbishment window {windowLabel}</span>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <div style={{ width: 10, height: 10, background: UPCOMING_PIPELINE, flexShrink: 0 }} />
          <span style={{ fontSize: 11, color: "#1F2937" }}>Upcoming pipeline</span>
        </div>
      </div>
    </ChartCard>
  );
}
