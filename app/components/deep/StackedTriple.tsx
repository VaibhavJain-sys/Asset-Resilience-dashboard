"use client";

// CSS div-based stacked triple: 3 vertical bars side by side
// Used in deep-dive "by region" charts

interface StackedBarSegment {
  pct: number;
  color: string;
}

interface BarDef {
  segments: StackedBarSegment[];
  total: string;
  label: string; // region name
}

interface StackedTripleProps {
  bars: [BarDef, BarDef, BarDef];
  legend: { color: string; label: string }[];
  minPctLabel?: number;
}

export default function StackedTriple({ bars, legend, minPctLabel = 7 }: StackedTripleProps) {
  return (
    <div>
      <div style={{ display: "flex", gap: 20, justifyContent: "center", alignItems: "flex-end", marginBottom: 12 }}>
        {bars.map((bar, bi) => (
          <div key={bi} style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
            <span style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{bar.total}</span>
            <div style={{ width: 64, height: 200, display: "flex", flexDirection: "column", overflow: "hidden" }}>
              {bar.segments.map((seg, si) => {
                const isLight = ["#D1D5DB", "#9DC3E6", "#F2DC8C", "#FBEFC0", "#E8C547", "#A9D18E"].includes(seg.color);
                const showLabel = seg.pct >= minPctLabel;
                return (
                  <div
                    key={si}
                    style={{
                      height: `${seg.pct}%`,
                      background: seg.color,
                      display: "flex",
                      alignItems: "center",
                      justifyContent: "center",
                      overflow: "hidden",
                    }}
                  >
                    {showLabel && (
                      <span style={{ fontSize: 11, fontWeight: 700, color: isLight ? "#1F2937" : "white" }}>{seg.pct}%</span>
                    )}
                  </div>
                );
              })}
            </div>
            <span style={{ fontSize: 11, color: "#6B7280", textAlign: "center" }}>{bar.label}</span>
          </div>
        ))}
      </div>
      <div style={{ display: "flex", gap: 14, justifyContent: "center", flexWrap: "wrap" }}>
        {legend.map((l) => (
          <div key={l.label} style={{ display: "flex", alignItems: "center", gap: 4 }}>
            <div style={{ width: 10, height: 10, background: l.color, flexShrink: 0 }} />
            <span style={{ fontSize: 11, color: "#1F2937" }}>{l.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
