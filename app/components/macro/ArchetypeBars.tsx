"use client";

import { useMemo } from "react";
import { useFilterStore } from "@/lib/state";
import { ALL_SECTORS } from "@/lib/data";
import {
  LIFECYCLE_ARCHETYPES,
  ARCHETYPE_ORDER,
  ARCHETYPE_COLORS,
  ARCHETYPE_CARDS,
  type ArchetypeKey,
} from "@/lib/lifecycleArchetypes";
import { LIFECYCLE_METADATA } from "@/lib/lifecycleMetadata";
import * as LucideIcons from "lucide-react";


export default function ArchetypeBars() {
  const { view, selectedSectors } = useFilterStore();

  // Compute Industry Average from selected sectors
  const industryAverage = useMemo(() => {
    const filtered = ALL_SECTORS.filter((s) => selectedSectors.has(s.name));
    if (filtered.length === 0) return null;

    const totals: Record<ArchetypeKey, { plants: number; capacity: number }> = {
      build_smart: { plants: 0, capacity: 0 },
      proactive_resilience: { plants: 0, capacity: 0 },
      resilient_refurb: { plants: 0, capacity: 0 },
      selective_investment: { plants: 0, capacity: 0 },
      renew_decisively: { plants: 0, capacity: 0 },
    };

    let totalPlants = 0;
    let totalCapacity = 0;

    for (const sector of filtered) {
      const arch = LIFECYCLE_ARCHETYPES[sector.name];
      if (!arch) continue;
      for (const key of ARCHETYPE_ORDER) {
        totals[key].plants += arch[key].plants;
        totals[key].capacity += arch[key].capacity;
      }
      totalPlants += arch.total_plants;
      totalCapacity += arch.total_capacity;
    }

    return { totals, totalPlants, totalCapacity };
  }, [selectedSectors]);

  // Get active sectors, sorted alphabetically
  const activeSectors = useMemo(
    () =>
      ALL_SECTORS.filter((s) => selectedSectors.has(s.name)).sort(
        (a, b) => a.name.localeCompare(b.name)
      ),
    [selectedSectors]
  );

  // Interpolate green color for refurb cycle (10 yrs = light, 35 yrs = dark)
  const getCycleChipColor = (years: number): string => {
    const min = 10;
    const max = 35;
    const t = Math.max(0, Math.min(1, (years - min) / (max - min)));

    // Light green: #D4E7D4 (212, 231, 212), Dark green: #4A7C4A (74, 124, 74)
    const r = Math.round(212 - (212 - 74) * t);
    const g = Math.round(231 - (231 - 124) * t);
    const b = Math.round(212 - (212 - 74) * t);
    return `rgb(${r}, ${g}, ${b})`;
  };

  return (
    <div style={{ background: "#FFFFFF", border: "1px solid #E5E7EB", padding: "22px 24px" }}>
      {/* Section title */}
      <h3
        style={{
          fontSize: 14,
          fontWeight: 700,
          color: "#111827",
          textTransform: "uppercase",
          letterSpacing: "0.05em",
          marginBottom: 16,
        }}
      >
        Lifecycle Archetypes & Actions Required
      </h3>

      {/* 5-BUCKET HEADER ROW — 5 EQUAL-WIDTH BOXES */}
      <div
        style={{
          display: "flex",
          gap: 12,
          marginBottom: 20,
        }}
      >
        {/* Box 1: Upcoming */}
        <div
          style={{
            flex: "1 1 20%",
            background: "#737373",
            padding: "16px 20px",
            borderRadius: 6,
            color: "#FFFFFF",
          }}
        >
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Upcoming
          </div>
          <div
            style={{
              fontSize: 13,
              lineHeight: 1.4,
            }}
          >
            In construction or yet to enter commercial service
          </div>
        </div>

        {/* Box 2: Young (light pink) */}
        <div
          style={{
            flex: "1 1 20%",
            background: "#EA9999",
            padding: "16px 20px",
            borderRadius: 6,
            color: "#FFFFFF",
          }}
        >
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Young
          </div>
          <div
            style={{
              fontSize: 13,
              lineHeight: 1.4,
            }}
          >
            Years from a major refurbishment opportunity
          </div>
        </div>

        {/* Box 3: Young (dark red) */}
        <div
          style={{
            flex: "1 1 20%",
            background: "#8B0000",
            padding: "16px 20px",
            borderRadius: 6,
            color: "#FFFFFF",
          }}
        >
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Young
          </div>
          <div
            style={{
              fontSize: 13,
              lineHeight: 1.4,
            }}
          >
            Approaching a major refurbishment opportunity
          </div>
        </div>

        {/* Box 4: Mature & Ageing */}
        <div
          style={{
            flex: "1 1 20%",
            background: "#A990B8",
            padding: "16px 20px",
            borderRadius: 6,
            color: "#FFFFFF",
          }}
        >
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Mature & Ageing
          </div>
          <div
            style={{
              fontSize: 13,
              lineHeight: 1.4,
            }}
          >
            Beyond all major refurbishment opportunities
          </div>
        </div>

        {/* Box 5: Nearing EOL */}
        <div
          style={{
            flex: "1 1 20%",
            background: "#6D5DAB",
            padding: "16px 20px",
            borderRadius: 6,
            color: "#FFFFFF",
          }}
        >
          <div
            style={{
              fontSize: 16,
              fontWeight: 700,
              marginBottom: 8,
            }}
          >
            Nearing EOL
          </div>
          <div
            style={{
              fontSize: 13,
              lineHeight: 1.4,
            }}
          >
            Final stage of useful life
          </div>
        </div>
      </div>

      {/* Chart */}
      <div style={{ marginBottom: 20 }}>
        {/* Industry Average row (top) */}
        {industryAverage && (
          <>
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "180px 1fr 60px",
                gap: 16,
                alignItems: "center",
                paddingBottom: 12,
                borderBottom: "2px dashed #D1D5DB",
                marginBottom: 12,
              }}
            >
              <span style={{ fontSize: 12, fontWeight: 600, color: "#111827" }}>
                Industry average
              </span>
              <div
                style={{
                  display: "flex",
                  width: "100%",
                  height: 24,
                  background: "#F3F4F6",
                  overflow: "hidden",
                  borderRadius: 3,
                  gap: 0,
                  margin: 0,
                  padding: 0,
                  isolation: "isolate",
                }}
              >
                {ARCHETYPE_ORDER.map((key) => {
                  const total =
                    view === "capacity"
                      ? industryAverage.totalCapacity
                      : industryAverage.totalPlants;
                  const value = industryAverage.totals[key][view === "capacity" ? "capacity" : "plants"];
                  const pct = total > 0 ? (value / total) * 100 : 0;
                  const textColor = key === "proactive_resilience" ? "#000000" : "#FFFFFF";

                  return (
                    <div
                      key={key}
                      style={{
                        width: `${pct}%`,
                        background: ARCHETYPE_COLORS[key],
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        border: "none",
                        margin: 0,
                        padding: 0,
                        position: "relative",
                      }}
                    >
                      {pct >= 4 && (
                        <span style={{ fontSize: 10, fontWeight: 700, color: textColor, position: "relative", zIndex: 1 }}>
                          {Math.round(pct)}%
                        </span>
                      )}
                    </div>
                  );
                })}
              </div>
              <div style={{ fontSize: 11, color: "#6B7280" }}>—</div>
            </div>
          </>
        )}

        {/* Individual sector rows */}
        {activeSectors.map((sector) => {
          const arch = LIFECYCLE_ARCHETYPES[sector.name];
          if (!arch) return null;

          const total =
            view === "capacity" ? arch.total_capacity : arch.total_plants;
          const cycleYears = LIFECYCLE_METADATA[sector.name]?.refurb_cycle ?? 25;
          const cycleColor = getCycleChipColor(cycleYears);
          const chipTextColor = cycleYears >= 20 ? "#FFFFFF" : "#1A1A1A";

          const showCapacityNA =
            view === "capacity" && (sector.name === "Steel" || sector.name === "Cement");

          return (
            <div
              key={sector.name}
              style={{
                display: "grid",
                gridTemplateColumns: "180px 1fr 60px",
                gap: 16,
                alignItems: "center",
                paddingBottom: 8,
                marginBottom: 8,
              }}
            >
              <span style={{ fontSize: 12, color: "#1F2937" }}>{sector.name}</span>

              {showCapacityNA ? (
                <div
                  style={{
                    padding: "4px 8px",
                    fontSize: 11,
                    color: "#6B7280",
                    fontStyle: "italic",
                  }}
                >
                  Capacity data not available
                </div>
              ) : (
                <div
                  style={{
                    display: "flex",
                    width: "100%",
                    height: 24,
                    background: "#F3F4F6",
                    overflow: "hidden",
                    borderRadius: 3,
                    gap: 0,
                    margin: 0,
                    padding: 0,
                    isolation: "isolate",
                  }}
                >
                  {ARCHETYPE_ORDER.map((key) => {
                    const value =
                      view === "capacity"
                        ? arch[key].capacity
                        : arch[key].plants;
                    const pct = total > 0 ? (value / total) * 100 : 0;
                    const textColor = key === "proactive_resilience" ? "#000000" : "#FFFFFF";

                    return (
                      <div
                        key={key}
                        style={{
                          width: `${pct}%`,
                          background: ARCHETYPE_COLORS[key],
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                          border: "none",
                          margin: 0,
                          padding: 0,
                          position: "relative",
                        }}
                      >
                        {pct >= 4 && (
                          <span style={{ fontSize: 10, fontWeight: 700, color: textColor, position: "relative", zIndex: 1 }}>
                            {Math.round(pct)}%
                          </span>
                        )}
                      </div>
                    );
                  })}
                </div>
              )}

              {/* Refurb cycle chip */}
              <div
                style={{
                  padding: "2px 8px",
                  background: cycleColor,
                  borderRadius: 12,
                  fontSize: 11,
                  fontWeight: 600,
                  color: chipTextColor,
                  textAlign: "center",
                  whiteSpace: "nowrap",
                }}
              >
                {cycleYears} yrs
              </div>
            </div>
          );
        })}
      </div>

      {/* Legend for refurb cycle */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, fontSize: 11, color: "#6B7280", marginBottom: 20 }}>
        <span>Refurbishment cycle:</span>
        <div style={{ display: "flex", alignItems: "center", gap: 4 }}>
          <span>Shorter</span>
          <div
            style={{
              height: 12,
              width: 60,
              background: "linear-gradient(to right, #D4E7D4, #4A7C4A)",
              borderRadius: 2,
            }}
          />
          <span>Longer</span>
        </div>
      </div>

      {/* 5-card row — MOVED BELOW CHART (FIX 2) */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 16,
        }}
      >
        {ARCHETYPE_ORDER.map((key) => {
          const card = ARCHETYPE_CARDS[key];
          const color = ARCHETYPE_COLORS[key];
          const IconComponent = LucideIcons[card.icon as keyof typeof LucideIcons] as any;

          return (
            <div
              key={key}
              style={{
                padding: "14px",
                border: `1px solid #E5E7EB`,
                borderLeft: `4px solid ${color}`,
                background: "#FAFAFA",
                borderRadius: 6,
              }}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 8, marginBottom: 8 }}>
                {IconComponent && <IconComponent size={16} color={color} />}
                <span style={{ fontSize: 12, fontWeight: 700, color: "#111827" }}>
                  {card.label}
                </span>
              </div>
              <p
                style={{
                  fontSize: 11,
                  color: "#4B5563",
                  margin: 0,
                  lineHeight: 1.4,
                }}
              >
                {card.definition}
              </p>
            </div>
          );
        })}
      </div>
    </div>
  );
}
