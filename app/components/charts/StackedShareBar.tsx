"use client";

// Shared SVG stacked horizontal bar chart used in macro tab
// padL=130, padR=110, padT=16, padB=48, viewBox 0 0 600 240

interface Segment {
  value: number;
  color: string;
  labelColor?: string; // defaults to white
}

interface BarRow {
  label: string;
  segments: Segment[];
  rightLabel: string; // e.g. "89.0k plants"
}

interface StackedShareBarProps {
  rows: BarRow[];
  noDataMsg?: string;
}

const W = 600;
const padL = 130;
const padR = 110;
const padT = 16;
const padB = 32;
// Bar dimensions made more compact (was 48/24) so all 13 sectors fit in one
// viewport without scrolling, and proportions stay consistent across
// "Both" / "Capacity-only" / "# Plants-only" view modes.
const barH = 28;
const barGap = 12;

export default function StackedShareBar({ rows, noDataMsg }: StackedShareBarProps) {
  if (!rows.length) {
    const H = 120;
    return (
      <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
        <text x={W / 2} y={H / 2} textAnchor="middle" dominantBaseline="middle" fill="#9CA3AF" fontSize={13}>
          {noDataMsg ?? "No sectors selected"}
        </text>
      </svg>
    );
  }

  const chartW = W - padL - padR;
  const H = padT + rows.length * barH + (rows.length - 1) * barGap + padB;

  const xTicks = [0, 25, 50, 75, 100];

  return (
    <svg viewBox={`0 0 ${W} ${H}`} style={{ width: "100%", display: "block" }}>
      {/* X-axis ticks */}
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
              const textFill = isLight ? "#1F2937" : (seg.labelColor ?? "white");
              const pctLabel = Math.round(pct * 100) + "%";
              // Show label when segment is at least ~5% AND wider than the
              // text glyphs themselves. Use a smaller font for narrow segments
              // (22..40px) so 6–9% segments still render their percentage
              // legibly instead of being clipped or hidden.
              const showLabel = pct >= 0.05 && segW > 22;
              const labelFontSize = segW < 40 ? 10 : 12;

              return (
                <g key={si}>
                  <rect x={segX} y={barY} width={Math.max(segW, 0)} height={barH} fill={seg.color} />
                  {showLabel && (
                    <text
                      x={segX + segW / 2}
                      y={barY + barH / 2}
                      textAnchor="middle"
                      dominantBaseline="middle"
                      fill={textFill}
                      fontSize={labelFontSize}
                      fontWeight={700}
                    >
                      {pctLabel}
                    </text>
                  )}
                </g>
              );
            })}

            {/* Right label */}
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
          </g>
        );
      })}
    </svg>
  );
}
