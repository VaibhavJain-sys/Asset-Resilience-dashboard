"use client";

interface ArchetypeCardData {
  num: number;
  title: string;
  subtitle: string;
  topColor: string;
  moment: string;
  body: string;
}

const ARCHETYPE_CARDS: ArchetypeCardData[] = [
  {
    num: 1,
    title: "Build smart",
    subtitle: "Upcoming / pre-commissioning",
    topColor: "#CC0000",
    moment: "Pre-commercial operation date",
    body: "Across pipeline assets, resilience is a design-stage choice - civil-engineering specifications for hydro, panel and inverter selection for solar, siting and grid-interconnect design for any sector. Once construction begins, retrofit costs multiply. The window closes at financial investment decision.",
  },
  {
    num: 2,
    title: "Proactive resilience",
    subtitle: "Operating, within useful life",
    topColor: "#2E2E38",
    moment: "Act ahead of the next cycle",
    body: "Assets are operational but not yet at the natural intervention point. Resilience must be addressed proactively through monitoring, hardening programmes, and climate-stress modelling. There is no immediate economic trigger - resilience must be sponsored, not waited for.",
  },
  {
    num: 3,
    title: "Renew decisively",
    subtitle: "Operating, past expected refurbishment cycle",
    topColor: "#6B7280",
    moment: "Refurbishment or life-extension decision",
    body: "Ageing assets reach a fork. Bundle resilience upgrades into the next major refurbishment, or face escalating exposure as physical risks intensify. Replacement vs life-extension must be a decisive strategic choice. This is the largest cross-sector capex pool over the next two decades.",
  },
  {
    num: 4,
    title: "No action needed",
    subtitle: "Certification-driven, lifecycle-agnostic",
    topColor: "#A9D18E",
    moment: "Verified at design and operations",
    body: "Some assets - regardless of age - already meet resilience standards through independent third-party certification (e.g., Hydropower Sustainability Standard, IFC Performance Standards, or sector-specific equivalents). For these, no incremental action is required; the focus is on maintaining certification status.",
  },
];

export default function ArchetypeCards() {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 10 }}>
      {ARCHETYPE_CARDS.map((card) => {
        const isDark = card.topColor === "#CC0000" || card.topColor === "#2E2E38" || card.topColor === "#6B7280";
        const numTextColor = isDark ? "white" : "#1F2937";
        return (
          <div
            key={card.num}
            style={{
              background: "#FFFFFF",
              border: "1px solid #E5E7EB",
              borderTop: `3px solid ${card.topColor}`,
              padding: 18,
              position: "relative",
            }}
          >
            {/* Numbered circle */}
            <div
              style={{
                width: 24,
                height: 24,
                borderRadius: "50%",
                background: card.topColor,
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 700, color: numTextColor }}>{card.num}</span>
            </div>

            {/* Title */}
            <div style={{ fontSize: 15, fontWeight: 700, color: "#111827", marginBottom: 3 }}>{card.title}</div>
            {/* Subtitle */}
            <div style={{ fontSize: 11.5, fontWeight: 600, color: "#6B7280", marginBottom: 12 }}>{card.subtitle}</div>
            {/* Divider */}
            <div style={{ borderTop: "1px solid #E5E7EB", marginBottom: 10 }} />
            {/* Moment that matters */}
            <div style={{ fontSize: 10, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.08em", color: "#9CA3AF", marginBottom: 4 }}>
              Moment that matters
            </div>
            <div style={{ fontSize: 12.5, fontWeight: 700, color: "#1F2937", marginBottom: 8 }}>{card.moment}</div>
            {/* Body */}
            <div style={{ fontSize: 11.5, color: "#6B7280", lineHeight: 1.5 }}>{card.body}</div>
          </div>
        );
      })}
    </div>
  );
}
