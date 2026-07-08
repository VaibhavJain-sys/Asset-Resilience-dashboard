"use client";

import { useFilterStore } from "@/lib/state";
import { ALL_SECTORS } from "@/lib/data";
import type { LiveSector } from "@/lib/data";

// Grey shade scales with cycle length
function greyForYears(years: number, maxYears: number): string {
  // Map years to a grey scale: shorter = lighter, longer = darker
  const ratio = years / maxYears;
  if (ratio < 0.2) return "#E5E7EB";
  if (ratio < 0.4) return "#D1D5DB";
  if (ratio < 0.6) return "#9CA3AF";
  if (ratio < 0.8) return "#6B7280";
  return "#374151";
}

export default function RefurbChart() {
  const { selectedSectors } = useFilterStore();
  const activeSectors = (ALL_SECTORS.filter(
    (s) => s.live && selectedSectors.has(s.name)
  ) as LiveSector[]).sort((a, b) => b.refurbYears - a.refurbYears);

  const maxYears = Math.max(...(activeSectors.length ? activeSectors.map((s) => s.refurbYears) : [30]));
  const niceMax = Math.ceil(maxYears / 10) * 10;

  const W = 1200;
  const padL = 130;
  const padR = 110;
  const padT = 16;
  const padB = 48;
  // Compact bar dimensions so all 13 sectors fit comfortably in one viewport
  // when the chart is shown in single-card (Plants-only / Capacity-only) view.
  const barH = 22;
  const barGap = 12;
  const chartW = W - padL - padR;
  const H = activeSectors.length
    ? padT + activeSectors.length * barH + (activeSectors.length - 1) * barGap + padB
    : 120;

  const tickStep = 5;
  const ticks = Array.from({ length: Math.floor(niceMax / tickStep) + 1 }, (_, i) => i * tickStep);

  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", padding: "22px 26px" }}>
      <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginBottom: 6 }}>
        Refurbishment cycle length across sectors
      </div>
      <div style={{ fontSize: 13.5, fontWeight: 600, fontStyle: "italic", color: "#CC0000", lineHeight: 1.45, marginBottom: 14 }}>
        Hydropower&apos;s 25-year cycle locks in capex decisions; Solar&apos;s 10-year cycle creates 2-3x more decision moments to embed resilience.
      </div>

      {activeSectors.length === 0 ? (
        <div style={{ textAlign: "center", padding: "40px 0", color: "#9CA3AF", fontSize: 13 }}>No sectors selected</div>
      ) : (
        <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
          {ticks.map((yr) => {
            const x = padL + (yr / niceMax) * chartW;
            return (
              <g key={yr}>
                <line x1={x} y1={padT} x2={x} y2={H - padB + 4} stroke="#E5E7EB" strokeWidth={yr === 0 ? 1 : 0.5} strokeDasharray={yr === 0 ? "none" : "2,2"} />
                <text x={x} y={H - padB + 16} textAnchor="middle" fill="#9CA3AF" fontSize={11}>{yr}</text>
              </g>
            );
          })}

          {/* Axis title */}
          <text x={padL + chartW / 2} y={H - 6} textAnchor="middle" fill="#6B7280" fontSize={11}>
            Years between refurbishment cycles
          </text>

          {activeSectors.map((s, i) => {
            const barY = padT + i * (barH + barGap);
            const barW = (s.refurbYears / niceMax) * chartW;
            const grey = greyForYears(s.refurbYears, niceMax);
            return (
              <g key={s.name}>
                <text x={padL - 10} y={barY + barH / 2} textAnchor="end" dominantBaseline="middle" fill="#111827" fontSize={12} fontWeight={700}>
                  {s.name}
                </text>
                <rect x={padL} y={barY} width={barW} height={barH} fill={grey} />
                <text x={padL + barW + 10} y={barY + barH / 2} dominantBaseline="middle" fill="#111827" fontSize={11.5} fontWeight={700}>
                  {s.refurbYears} years
                </text>
              </g>
            );
          })}
        </svg>
      )}

      <div style={{ borderTop: "1px solid #F3F4F6", paddingTop: 10, marginTop: 10, fontSize: 11.5, color: "#6B7280" }}>
        Note: Indicative refurbishment cycle length per sector. Shorter cycles create more frequent decision points to embed resilience; longer cycles compound the consequence of each refurb choice.
      </div>
    </div>
  );
}
