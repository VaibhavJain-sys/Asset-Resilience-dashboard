"use client";

// Shared chart card wrapper for deep-dive charts
interface ChartCardProps {
  title: string;
  callout: string;
  footnote: string;
  children: React.ReactNode;
}

export function ChartCard({ title, callout, footnote, children }: ChartCardProps) {
  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", padding: "16px 18px", display: "flex", flexDirection: "column" }}>
      {/* Title */}
      <div style={{ fontSize: 14, fontWeight: 700, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginBottom: 8 }}>
        {title}
      </div>
      {/* Red rule */}
      <div style={{ width: 32, height: 2, background: "#CC0000", marginBottom: 8 }} />
      {/* Callout */}
      <div style={{ fontSize: 12, fontStyle: "italic", fontWeight: 600, color: "#CC0000", lineHeight: 1.45, marginBottom: 14 }}>
        {callout}
      </div>
      {/* Chart content */}
      <div style={{ flex: 1 }}>{children}</div>
      {/* Footnote */}
      <div style={{ borderTop: "1px solid #E5E7EB", paddingTop: 8, marginTop: 12, fontSize: 10.5, color: "#6B7280", lineHeight: 1.45 }}>
        {footnote}
      </div>
    </div>
  );
}

// KPI strip card
interface KpiCardProps {
  value: string;
  label: string;
  subLabel: string;
}

export function KpiCard({ value, label, subLabel }: KpiCardProps) {
  return (
    <div
      style={{
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        borderTop: "3px solid #CC0000",
        padding: "18px 20px 16px 20px",
      }}
    >
      <div style={{ fontSize: 28, fontWeight: 700, lineHeight: 1.1, color: "#111827" }}>{value}</div>
      <div style={{ fontSize: 13, fontWeight: 600, color: "#1F2937", marginTop: 6 }}>{label}</div>
      <div style={{ fontSize: 11, color: "#6B7280", marginTop: 4 }}>{subLabel}</div>
    </div>
  );
}
