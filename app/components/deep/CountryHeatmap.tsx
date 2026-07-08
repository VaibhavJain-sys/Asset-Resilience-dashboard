"use client";

// =============================================================================
// CountryHeatmap — choropleth world map showing per-country plant or capacity
// concentration for a single sector, paired with a top-5 ranked list.
//
// Data: data/countryData.json (operating plants per sector per country with
//   ISO-3 codes; pre-aggregated from Excel "Filtered Data" tabs).
// Geometry: world-atlas/countries-110m.json fetched from CDN at runtime.
// Scale: quantile (5 buckets) over the active metric for the active sector —
//   ensures even color spread across countries even when one country dominates.
// Color palette: Bain-red sequential (5 stops, light pink → dark Bain red).
// =============================================================================

import { useEffect, useMemo, useState } from "react";
import { geoPath, geoNaturalEarth1 } from "d3-geo";
import { scaleQuantile } from "d3-scale";
import { feature } from "topojson-client";
import type { Feature, Geometry, GeoJSON } from "geojson";
import countryData from "@/data/countryData.json";
import { ChartCard } from "@/app/components/deep/DeepComponents";
import { formatCapacity, capacityRawUnit } from "@/lib/capacityFormat";

// ---------- Types -----------------------------------------------------------

type Metric = "plants" | "capacity";

interface CountryRow {
  name: string;
  iso3: string;
  plants: number;
  capacity: number;
}

interface SectorCountryData {
  unit: string;             // raw capacity unit (MW/kW/mtpa/ttpa/Kt/yr/Mt/yr)
  total_plants: number;
  total_capacity: number;
  n_countries: number;
  countries: CountryRow[];
}

const ALL_DATA = countryData as Record<string, SectorCountryData>;

// ---------- Color palette ---------------------------------------------------
// 5-stop Bain-red sequential — light pink to dark Bain red.

const COLOR_RAMP = [
  "#FFF5F5",   // 0 — bucket 1: lightest (smallest countries with data)
  "#F8D7D7",   // 1 — bucket 2
  "#EFA7A7",   // 2 — bucket 3
  "#D86060",   // 3 — bucket 4
  "#A41818",   // 4 — bucket 5: darkest (top countries)
];

const NO_DATA_COLOR = "#EEF0F2";
const STROKE_COLOR  = "#FFFFFF";

// ---------- World-atlas naming overrides ------------------------------------
// world-atlas v2 country names differ from our normalized names in a few cases.
// This maps world-atlas's `properties.name` → our canonical name for joining.

const WORLD_ATLAS_TO_OURS: Record<string, string> = {
  "United States of America":         "United States",
  "Russian Federation":               "Russia",
  "Iran (Islamic Republic of)":       "Iran",
  "Czechia":                          "Czech Republic",
  "Korea, Republic of":               "South Korea",
  "Republic of Korea":                "South Korea",
  "Korea":                            "South Korea",
  "Democratic People's Republic of Korea": "North Korea",
  "Turkey":                           "Türkiye",
  "Republic of the Congo":            "Congo",
  "Dem. Rep. Congo":                  "Democratic Republic of the Congo",
  "Congo, the Democratic Republic of the": "Democratic Republic of the Congo",
  "Lao People's Democratic Republic": "Laos",
  "Viet Nam":                         "Vietnam",
  "Bolivia (Plurinational State of)": "Bolivia",
  "Venezuela (Bolivarian Republic of)": "Venezuela",
  "Tanzania, United Republic of":     "Tanzania",
  "Moldova, Republic of":             "Moldova",
  "Syrian Arab Republic":             "Syria",
  "Palestine, State of":              "Palestine",
  "Taiwan, Province of China":        "Taiwan",
  "Brunei Darussalam":                "Brunei",
  "Macedonia":                        "North Macedonia",
  "Republic of Macedonia":            "North Macedonia",
  "Cabo Verde":                       "Cabo Verde",
  "Eswatini":                         "Eswatini",
  "Cote d'Ivoire":                    "Côte d'Ivoire",
};

// ---------- Helpers ---------------------------------------------------------

function fmtNum(n: number): string {
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1).replace(/\.0$/, "") + "M";
  if (n >= 1_000)     return (n / 1_000).toFixed(1).replace(/\.0$/, "") + "k";
  return n.toLocaleString("en-US");
}

function fmtCapacityValue(rawTotal: number, displayName: string): string {
  // Reuse the dashboard's existing per-sector unit conversion
  return formatCapacity(rawTotal, displayName).value;
}

// ---------- Component -------------------------------------------------------

interface Props {
  sector: string;   // sector display name; must be a key in countryData.json
}

interface GeoFeature extends Feature<Geometry, { name?: string } & Record<string, unknown>> {
  id?: string | number;
}

export default function CountryHeatmap({ sector }: Props) {
  const sectorData = ALL_DATA[sector];
  const [metric, setMetric] = useState<Metric>("plants");
  const [worldGeo, setWorldGeo] = useState<GeoFeature[] | null>(null);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [hoveredCountry, setHoveredCountry] = useState<{ name: string; plants: number; capacity: number } | null>(null);

  // Fetch world TopoJSON once on mount
  useEffect(() => {
    let cancelled = false;
    fetch("https://cdn.jsdelivr.net/npm/world-atlas@2/countries-110m.json")
      .then((r) => {
        if (!r.ok) throw new Error(`HTTP ${r.status}`);
        return r.json();
      })
      .then((topo) => {
        if (cancelled) return;
        // eslint-disable-next-line @typescript-eslint/no-explicit-any
        const featureCollection = feature(topo as any, (topo as any).objects.countries) as unknown as { features: GeoFeature[] };
        setWorldGeo(featureCollection.features);
      })
      .catch((e) => {
        if (!cancelled) setLoadError(String(e));
      });
    return () => {
      cancelled = true;
    };
  }, []);

  // Build a name → CountryRow lookup keyed on canonical (our) name
  const byName = useMemo(() => {
    const map = new Map<string, CountryRow>();
    if (sectorData) {
      for (const c of sectorData.countries) map.set(c.name, c);
    }
    return map;
  }, [sectorData]);

  // Quantile scale across the active metric (excludes zeros — quantile is over
  // countries WITH data, so countries with zero get the no-data color).
  const colorScale = useMemo(() => {
    if (!sectorData) return null;
    const values = sectorData.countries
      .map((c) => (metric === "plants" ? c.plants : c.capacity))
      .filter((v) => v > 0);
    if (values.length === 0) return null;
    return scaleQuantile<string>().domain(values).range(COLOR_RAMP);
  }, [sectorData, metric]);

  // d3-geo Natural Earth 1 projection — accurate-area, friendly outline for choropleth.
  // (Visually similar to Robinson but native in d3-geo without the d3-geo-projection package.)
  const { pathFn, viewBox } = useMemo(() => {
    const w = 720, h = 380;
    const proj = geoNaturalEarth1().translate([w / 2, h / 2 + 14]).scale(135);
    return {
      pathFn: geoPath(proj),
      viewBox: `0 0 ${w} ${h}`,
    };
  }, []);

  if (!sectorData) {
    return (
      <ChartCard title={`${sector} plant distribution by country`} callout="No country data available for this sector." footnote="">
        <div />
      </ChartCard>
    );
  }

  // Top-5 list for the active metric
  const sortedByMetric = [...sectorData.countries].sort((a, b) =>
    (metric === "plants" ? b.plants - a.plants : b.capacity - a.capacity)
  );
  const top5 = sortedByMetric.slice(0, 5);

  const totalForPct = metric === "plants"
    ? sectorData.total_plants
    : sectorData.total_capacity;

  const formatValue = (v: number) =>
    metric === "plants" ? fmtNum(v) : `${fmtCapacityValue(v, sector)} ${formatCapacity(0, sector).unit}`;

  // Auto-generated insight — top-3 share
  const top3 = sortedByMetric.slice(0, 3);
  const top3Names = top3.map((c) => c.name).join(", ");
  const top3Sum = top3.reduce((s, c) => s + (metric === "plants" ? c.plants : c.capacity), 0);
  const top3Pct = totalForPct > 0 ? Math.round((top3Sum / totalForPct) * 100) : 0;
  const metricLabel = metric === "plants" ? "operating plants" : "operating capacity";
  const callout = `${top3Names} host ${top3Pct}% of ${sector.toLowerCase()} ${metricLabel}; ${sectorData.n_countries} countries in total.`;

  return (
    <ChartCard
      title={`${sector} operating-plant distribution by country`}
      callout={callout}
      footnote="Operating assets only (excludes pipeline, retired, mothballed). Country data sourced from the Global Energy Monitor sector workbooks; small islands and territories may not render on the 110m world topology."
    >
      {/* Metric toggle — top-right of card body */}
      <div style={{ display: "flex", justifyContent: "flex-end", marginBottom: 8 }}>
        <div style={{ display: "flex", border: "1px solid #E5E7EB", borderRadius: 4, overflow: "hidden", fontSize: 12 }}>
          {(["plants", "capacity"] as Metric[]).map((m) => {
            const active = metric === m;
            return (
              <button
                key={m}
                onClick={() => setMetric(m)}
                style={{
                  padding: "3px 12px",
                  background: active ? "#CC0000" : "#FFFFFF",
                  color:      active ? "#FFFFFF" : "#1F2937",
                  border:     "none",
                  cursor:     "pointer",
                  fontWeight: active ? 700 : 500,
                  fontSize:   12,
                  fontFamily: "inherit",
                }}
              >
                {m === "plants" ? "# Plants" : "Capacity"}
              </button>
            );
          })}
        </div>
      </div>

      {/* Split layout: map ~65% left, top-5 list ~35% right */}
      <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1.85fr) minmax(0, 1fr)", gap: 16, alignItems: "start" }}>
        {/* MAP COLUMN */}
        <div style={{ position: "relative", minWidth: 0 }}>
          {loadError && (
            <div style={{ padding: 20, color: "#6B7280", fontSize: 12, textAlign: "center" }}>
              Map data could not be loaded ({loadError}). Top-5 list still available on the right.
            </div>
          )}
          {!loadError && (
            <div style={{ position: "relative" }}>
              <svg viewBox={viewBox} style={{ width: "100%", display: "block", background: "#FAFAFA" }}>
                {worldGeo &&
                  worldGeo.map((geo, idx) => {
                    const rawName = geo.properties?.name ?? "";
                    const ourName = WORLD_ATLAS_TO_OURS[rawName] ?? rawName;
                    const row = byName.get(ourName);
                    const value = row ? (metric === "plants" ? row.plants : row.capacity) : 0;
                    const fill = row && value > 0 && colorScale ? colorScale(value) : NO_DATA_COLOR;
                    const d = pathFn(geo as unknown as Parameters<typeof pathFn>[0]) ?? "";

                    return (
                      <path
                        key={idx}
                        d={d}
                        fill={fill}
                        stroke={STROKE_COLOR}
                        strokeWidth={0.4}
                        onMouseEnter={() =>
                          setHoveredCountry({
                            name: ourName,
                            plants: row?.plants ?? 0,
                            capacity: row?.capacity ?? 0,
                          })
                        }
                        onMouseLeave={() => setHoveredCountry(null)}
                        style={{ cursor: row ? "pointer" : "default", transition: "fill 0.15s" }}
                      />
                    );
                  })}
              </svg>

              {/* Hover tooltip — top-right of map */}
              {hoveredCountry && (
                <div style={{ position: "absolute", top: 8, right: 8, background: "#FFFFFF", border: "1px solid #E5E7EB", borderRadius: 4, padding: "6px 10px", fontSize: 11, color: "#1F2937", boxShadow: "0 1px 3px rgba(0,0,0,0.08)", pointerEvents: "none", maxWidth: 200 }}>
                  <div style={{ fontWeight: 700, marginBottom: 2 }}>{hoveredCountry.name}</div>
                  {hoveredCountry.plants > 0 ? (
                    <>
                      <div>{fmtNum(hoveredCountry.plants)} plants</div>
                      <div style={{ color: "#6B7280" }}>
                        {fmtCapacityValue(hoveredCountry.capacity, sector)} {formatCapacity(0, sector).unit}
                      </div>
                    </>
                  ) : (
                    <div style={{ color: "#9CA3AF" }}>No operating plants</div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* Color legend — horizontal strip below the map */}
          <div style={{ marginTop: 8, display: "flex", alignItems: "center", gap: 10, justifyContent: "center", fontSize: 10.5, color: "#6B7280" }}>
            <span>Less</span>
            <div style={{ display: "flex", border: "1px solid #E5E7EB", borderRadius: 2 }}>
              {COLOR_RAMP.map((c, i) => (
                <div key={i} style={{ width: 32, height: 12, background: c }} />
              ))}
            </div>
            <span>More</span>
            <span style={{ color: "#9CA3AF" }}>
              ({metric === "plants" ? "# operating plants" : `operating capacity (${capacityRawUnit(sector) === "kW" || capacityRawUnit(sector) === "MW" ? "GW" : capacityRawUnit(sector) === "ttpa" ? "mtpa" : capacityRawUnit(sector) === "Kt/yr" ? "Mt/yr" : capacityRawUnit(sector)})`})
            </span>
          </div>
        </div>

        {/* TOP-5 LIST COLUMN */}
        <div style={{ minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 700, textTransform: "uppercase", letterSpacing: "0.06em", color: "#6B7280", marginBottom: 8 }}>
            Top 5 by {metric === "plants" ? "plants" : "capacity"}
          </div>
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            {top5.map((c, i) => {
              const v = metric === "plants" ? c.plants : c.capacity;
              const pct = totalForPct > 0 ? Math.round((v / totalForPct) * 100) : 0;
              return (
                <div key={c.iso3} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "6px 8px", background: "#F9FAFB", borderRadius: 3, fontSize: 12 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, minWidth: 0 }}>
                    <span style={{ fontWeight: 700, color: "#6B7280", width: 14, flexShrink: 0 }}>{i + 1}.</span>
                    <span style={{ fontWeight: 600, color: "#111827", whiteSpace: "nowrap", overflow: "hidden", textOverflow: "ellipsis" }}>{c.name}</span>
                  </div>
                  <div style={{ display: "flex", alignItems: "baseline", gap: 4, flexShrink: 0, marginLeft: 8 }}>
                    <span style={{ fontWeight: 700, color: "#111827" }}>{formatValue(v)}</span>
                    <span style={{ color: "#9CA3AF", fontSize: 11 }}>({pct}%)</span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </ChartCard>
  );
}
