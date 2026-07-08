"use client";

import { ALL_SECTORS } from "@/lib/data";
import type { LiveSector } from "@/lib/data";
import { formatCapacity } from "@/lib/capacityFormat";
import {
  SolarIcon, HydroIcon, WindIcon, WindOffshoreIcon, NuclearIcon, CoalIcon,
  OilGasIcon, LngExportIcon, LngImportIcon, SteelIcon, CementIcon, EthyleneIcon,
  DataCentersIcon,
} from "@/app/components/deep/SectorIcons";

interface TileGridProps {
  onSelect: (sectorName: string) => void;
}

// ── Sector icons ──────────────────────────────────────────────────────────────
// Map sector display name → icon component. Uses the same icon set as the
// deep-dive page headers (SectorIcons.tsx) so the visual identity is consistent
// across the tile grid and the deep-dive pages.
const SECTOR_ICON_MAP: Record<string, React.ComponentType<{ size?: number; color?: string }>> = {
  "Solar":            SolarIcon,
  "Wind — Onshore":   WindIcon,
  "Wind — Offshore":  WindOffshoreIcon,
  "Hydropower":       HydroIcon,
  "Nuclear":          NuclearIcon,
  "Coal":             CoalIcon,
  "Oil & Gas Plants": OilGasIcon,
  "LNG Export":       LngExportIcon,
  "LNG Import":       LngImportIcon,
  "Steel":            SteelIcon,
  "Cement":           CementIcon,
  "Ethylene":         EthyleneIcon,
  "Data Centers":     DataCentersIcon,
};

function SectorIcon({ name, size = 32, color = "#CC0000" }: { name: string; size?: number; color?: string }) {
  const Icon = SECTOR_ICON_MAP[name];
  if (Icon) return <Icon size={size} color={color} />;
  // Fallback for any sector not in the map — keep parity with legacy switch
  // by retaining the originals (Natural Gas, Transmission, Ports, Airports, Rail, Water).
  const s = size;
  switch (name) {
    case "Hydropower":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Dam wall */}
          <rect x="3" y="18" width="26" height="4" rx="1" fill={color} opacity="0.15" />
          <rect x="3" y="18" width="26" height="4" rx="1" stroke={color} strokeWidth="1.5" />
          {/* Water wave above */}
          <path d="M3 14 Q7 10 11 14 Q15 18 19 14 Q23 10 29 14" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
          <path d="M3 17 Q7 13 11 17 Q15 21 19 17 Q23 13 29 17" stroke={color} strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.4" />
          {/* Turbine outlet */}
          <rect x="13" y="22" width="6" height="6" rx="1" fill={color} opacity="0.2" stroke={color} strokeWidth="1.2" />
          {/* Flow arrow */}
          <line x1="16" y1="22" x2="16" y2="28" stroke={color} strokeWidth="1" opacity="0.5" />
        </svg>
      );
    case "Solar":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Sun */}
          <circle cx="16" cy="12" r="4" fill={color} opacity="0.2" stroke={color} strokeWidth="1.5" />
          {/* Rays */}
          {[0,45,90,135,180,225,270,315].map((deg) => {
            const r1 = 6, r2 = 9;
            const rad = (deg * Math.PI) / 180;
            return (
              <line
                key={deg}
                x1={16 + r1 * Math.cos(rad)}
                y1={12 + r1 * Math.sin(rad)}
                x2={16 + r2 * Math.cos(rad)}
                y2={12 + r2 * Math.sin(rad)}
                stroke={color}
                strokeWidth="1.5"
                strokeLinecap="round"
              />
            );
          })}
          {/* Panel grid */}
          <rect x="4" y="22" width="24" height="7" rx="1" fill={color} opacity="0.12" stroke={color} strokeWidth="1.3" />
          <line x1="12" y1="22" x2="12" y2="29" stroke={color} strokeWidth="1" opacity="0.5" />
          <line x1="20" y1="22" x2="20" y2="29" stroke={color} strokeWidth="1" opacity="0.5" />
          <line x1="4" y1="25.5" x2="28" y2="25.5" stroke={color} strokeWidth="1" opacity="0.5" />
        </svg>
      );
    case "Wind":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Tower */}
          <line x1="16" y1="14" x2="16" y2="30" stroke={color} strokeWidth="2" strokeLinecap="round" />
          {/* Hub */}
          <circle cx="16" cy="14" r="2" fill={color} opacity="0.3" stroke={color} strokeWidth="1.2" />
          {/* Blades */}
          <path d="M16 12 C15 8 12 5 14 3 C16 1 17 5 16 12Z" fill={color} opacity="0.7" />
          <path d="M18 15 C22 14 26 12 27 14 C28 16 24 17 18 15Z" fill={color} opacity="0.5" />
          <path d="M14 16 C10 18 7 20 6 18 C5 16 9 14 14 16Z" fill={color} opacity="0.35" />
        </svg>
      );
    case "Nuclear":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Core */}
          <circle cx="16" cy="16" r="3.5" fill={color} opacity="0.25" stroke={color} strokeWidth="1.4" />
          {/* Orbits */}
          <ellipse cx="16" cy="16" rx="10" ry="4" stroke={color} strokeWidth="1.2" opacity="0.7" />
          <ellipse cx="16" cy="16" rx="10" ry="4" stroke={color} strokeWidth="1.2" opacity="0.5"
            transform="rotate(60 16 16)" />
          <ellipse cx="16" cy="16" rx="10" ry="4" stroke={color} strokeWidth="1.2" opacity="0.35"
            transform="rotate(120 16 16)" />
        </svg>
      );
    case "Natural Gas":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Flame */}
          <path
            d="M16 28 C10 28 7 23 8 18 C9 14 12 13 12 10 C12 7 13 5 16 3 C16 6 17 7 19 8 C21 9 22 12 21 15 C23 13 23 10 22 8 C25 11 26 16 24 20 C23 24 20 28 16 28Z"
            fill={color} opacity="0.2" stroke={color} strokeWidth="1.3" strokeLinejoin="round"
          />
          {/* Inner flame */}
          <path
            d="M16 25 C13 25 12 22 13 19 C14 17 15 16 16 14 C17 16 18 17 18 20 C19 18 18 16 17 14 C19 16 20 19 19 22 C18.5 24 17 25 16 25Z"
            fill={color} opacity="0.5"
          />
        </svg>
      );
    case "Coal":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Smokestack pair */}
          <rect x="5" y="14" width="8" height="14" rx="1" fill={color} opacity="0.15" stroke={color} strokeWidth="1.3" />
          <rect x="19" y="18" width="8" height="10" rx="1" fill={color} opacity="0.15" stroke={color} strokeWidth="1.3" />
          {/* Smoke */}
          <path d="M9 14 C9 10 12 9 11 6 C10 3 8 3 8 1" stroke={color} strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.5" />
          <path d="M23 18 C23 14 26 13 25 10" stroke={color} strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.35" />
        </svg>
      );
    case "Data Centers":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Server racks */}
          {[4, 12, 20].map((y) => (
            <g key={y}>
              <rect x="4" y={y} width="24" height="6" rx="1" fill={color} opacity="0.1" stroke={color} strokeWidth="1.2" />
              <circle cx="9" cy={y + 3} r="1.2" fill={color} opacity="0.6" />
              <rect x="13" y={y + 2} width="10" height="2" rx="0.5" fill={color} opacity="0.3" />
            </g>
          ))}
        </svg>
      );
    case "Transmission":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Tower A-frame */}
          <line x1="8" y1="28" x2="16" y2="4" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="24" y1="28" x2="16" y2="4" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
          <line x1="10" y1="22" x2="22" y2="22" stroke={color} strokeWidth="1.3" opacity="0.6" />
          <line x1="11" y1="16" x2="21" y2="16" stroke={color} strokeWidth="1.3" opacity="0.6" />
          {/* Wires */}
          <path d="M4 10 Q10 14 16 10 Q22 6 28 10" stroke={color} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.7" />
          <path d="M4 13 Q10 17 16 13 Q22 9 28 13" stroke={color} strokeWidth="1.2" fill="none" strokeLinecap="round" opacity="0.4" />
        </svg>
      );
    case "Ports":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Crane arm */}
          <rect x="14" y="6" width="3" height="18" rx="1" fill={color} opacity="0.2" stroke={color} strokeWidth="1.3" />
          <rect x="14" y="6" width="14" height="3" rx="1" fill={color} opacity="0.2" stroke={color} strokeWidth="1.3" />
          {/* Cable + hook */}
          <line x1="24" y1="9" x2="24" y2="18" stroke={color} strokeWidth="1.2" strokeDasharray="2 1.5" />
          <rect x="21" y="18" width="6" height="4" rx="0.5" fill={color} opacity="0.3" stroke={color} strokeWidth="1" />
          {/* Water */}
          <path d="M2 26 Q6 24 10 26 Q14 28 18 26 Q22 24 26 26 Q29 27 30 26" stroke={color} strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.6" />
          {/* Dock */}
          <rect x="2" y="23" width="10" height="3" rx="0.5" fill={color} opacity="0.15" stroke={color} strokeWidth="1" />
        </svg>
      );
    case "Airports":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Runway */}
          <rect x="3" y="22" width="26" height="5" rx="1" fill={color} opacity="0.12" stroke={color} strokeWidth="1.3" />
          <line x1="8" y1="24.5" x2="11" y2="24.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          <line x1="15" y1="24.5" x2="17" y2="24.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          <line x1="21" y1="24.5" x2="24" y2="24.5" stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          {/* Plane */}
          <path d="M16 4 L20 12 L28 14 L16 17 L4 14 L12 12 Z" fill={color} opacity="0.2" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
          <line x1="16" y1="14" x2="16" y2="22" stroke={color} strokeWidth="1.2" opacity="0.4" />
        </svg>
      );
    case "Rail":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Tracks */}
          <line x1="8" y1="6" x2="8" y2="28" stroke={color} strokeWidth="2" strokeLinecap="round" />
          <line x1="24" y1="6" x2="24" y2="28" stroke={color} strokeWidth="2" strokeLinecap="round" />
          {/* Sleepers */}
          {[8, 13, 18, 23].map((y) => (
            <line key={y} x1="6" y1={y} x2="26" y2={y} stroke={color} strokeWidth="1.5" strokeLinecap="round" opacity="0.5" />
          ))}
          {/* Train */}
          <rect x="10" y="10" width="12" height="7" rx="1.5" fill={color} opacity="0.2" stroke={color} strokeWidth="1.3" />
          <rect x="12" y="12" width="3" height="3" rx="0.5" fill={color} opacity="0.5" />
          <rect x="17" y="12" width="3" height="3" rx="0.5" fill={color} opacity="0.5" />
        </svg>
      );
    case "Water":
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          {/* Drop */}
          <path d="M16 4 C16 4 8 14 8 20 C8 24.4 11.6 28 16 28 C20.4 28 24 24.4 24 20 C24 14 16 4 16 4Z"
            fill={color} opacity="0.15" stroke={color} strokeWidth="1.5" strokeLinejoin="round" />
          {/* Inner shine */}
          <path d="M13 18 C12 16 13 13 14 12" stroke={color} strokeWidth="1.2" strokeLinecap="round" opacity="0.5" />
        </svg>
      );
    default:
      return (
        <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
          <circle cx="16" cy="16" r="10" stroke={color} strokeWidth="1.5" opacity="0.4" />
        </svg>
      );
  }
}

// ── Stat cell ─────────────────────────────────────────────────────────────────
function StatCell({
  value,
  unit,
  label,
  dim,
  bordered,
}: {
  value: string;
  unit?: string;
  label: string;
  dim?: boolean;
  bordered?: boolean;
}) {
  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: 6,
        paddingLeft: bordered ? 18 : 0,
        borderLeft: bordered ? "1px solid #EDEFF2" : "none",
      }}
    >
      <div style={{ display: "flex", alignItems: "baseline", gap: 3 }}>
        <span
          style={{
            fontSize: 20,
            fontWeight: 700,
            letterSpacing: "-0.03em",
            lineHeight: 1,
            color: dim ? "#D1D5DB" : "#111827",
          }}
        >
          {value}
        </span>
        {unit && (
          <span
            style={{
              fontSize: 11,
              fontWeight: 600,
              letterSpacing: "0.01em",
              color: dim ? "#D1D5DB" : "#9CA3AF",
            }}
          >
            {unit}
          </span>
        )}
      </div>
      <div
        style={{
          fontSize: 10,
          fontWeight: 600,
          textTransform: "uppercase",
          letterSpacing: "0.08em",
          color: "#9CA3AF",
        }}
      >
        {label}
      </div>
    </div>
  );
}

// ── Main grid ─────────────────────────────────────────────────────────────────
export default function TileGrid({ onSelect }: TileGridProps) {
  return (
    <div>
      <div
        style={{
          fontSize: 10,
          fontWeight: 700,
          textTransform: "uppercase",
          letterSpacing: "0.1em",
          color: "#9CA3AF",
          marginBottom: 16,
        }}
      >
        Select a sector to open the full deep-dive
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 12 }}>
        {ALL_SECTORS.map((sector) => {
          if (sector.live) {
            const all = ["APAC", "EMEA", "Americas"] as const;
            let totalPlants = 0, totalCapMW = 0;
            for (const r of all) {
              const rl = sector.region_lifecycle[r];
              totalPlants += rl.plants.upcoming + rl.plants.new + rl.plants.mid + rl.plants.ageing;
              totalCapMW += rl.capacity.upcoming + rl.capacity.new + rl.capacity.mid + rl.capacity.ageing;
            }
            const plantsLabel = totalPlants >= 1000
              ? (totalPlants / 1000).toFixed(1) + "k"
              : String(totalPlants);
            // Per-sector capacity: raw values are in MW for power sectors, kW
            // for Data Centers, mtpa/Kt/yr/ttpa for industrial sectors. Use the
            // shared formatter so units render correctly across the dashboard.
            const cap = formatCapacity(totalCapMW, sector.name);

            return (
              <LiveTile
                key={sector.name}
                name={sector.name}
                plants={plantsLabel}
                gw={cap.value}
                gwUnit={cap.unit}
                avgAge={sector.avgAge + "y"}
                onClick={() => onSelect(sector.name)}
              />
            );
          } else {
            return (
              <DisabledTile key={sector.name} name={sector.name} flag={sector.flag} />
            );
          }
        })}
      </div>
    </div>
  );
}

// ── Live tile ─────────────────────────────────────────────────────────────────
function LiveTile({
  name,
  plants,
  gw,
  gwUnit,
  avgAge,
  onClick,
}: {
  name: string;
  plants: string;
  gw: string;
  gwUnit: string;
  avgAge: string;
  onClick: () => void;
}) {
  return (
    <div
      onClick={onClick}
      style={{
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        padding: "20px 20px 18px",
        cursor: "pointer",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        transition: "border-color 0.15s, box-shadow 0.15s",
      }}
      onMouseEnter={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = "#CC0000";
        el.style.boxShadow = "0 2px 10px rgba(204,0,0,0.06)";
      }}
      onMouseLeave={(e) => {
        const el = e.currentTarget as HTMLDivElement;
        el.style.borderColor = "#E5E7EB";
        el.style.boxShadow = "none";
      }}
    >
      {/* Live badge */}
      <div
        style={{
          position: "absolute",
          top: 14,
          right: 16,
          display: "flex",
          alignItems: "center",
          gap: 5,
        }}
      >
        <span
          style={{
            width: 5,
            height: 5,
            borderRadius: "50%",
            background: "#CC0000",
            display: "inline-block",
            flexShrink: 0,
          }}
        />
        <span
          style={{
            fontSize: 9,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "#CC0000",
          }}
        >
          Live
        </span>
      </div>

      {/* Icon */}
      <div style={{ marginBottom: 10 }}>
        <SectorIcon name={name} size={36} color="#CC0000" />
      </div>

      {/* Sector name */}
      <div
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: "#111827",
          lineHeight: 1.3,
          marginBottom: 18,
          paddingRight: 52,
        }}
      >
        {name}
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: "#F3F4F6", marginBottom: 16 }} />

      {/* Stats row */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          marginBottom: 18,
        }}
      >
        <StatCell value={plants} label="Plants" />
        <StatCell value={gw} unit={gwUnit} label="Capacity" bordered />
        <StatCell value={avgAge} label="Avg Age" bordered />
      </div>

      {/* CTA */}
      <div
        style={{
          fontSize: 11,
          fontWeight: 600,
          color: "#CC0000",
          letterSpacing: "0.01em",
          marginTop: "auto",
        }}
      >
        Open deep-dive &#8594;
      </div>
    </div>
  );
}

// ── Disabled tile ─────────────────────────────────────────────────────────────
function DisabledTile({ name, flag }: { name: string; flag: string }) {
  return (
    <div
      style={{
        background: "#FAFAFA",
        border: "1px solid #EBEBEB",
        padding: "20px 20px 18px",
        cursor: "not-allowed",
        position: "relative",
        display: "flex",
        flexDirection: "column",
        opacity: 0.55,
      }}
    >
      {/* Flag badge */}
      <div style={{ position: "absolute", top: 14, right: 16 }}>
        <span
          style={{
            fontSize: 9,
            fontWeight: 700,
            textTransform: "uppercase",
            letterSpacing: "0.1em",
            color: "#9CA3AF",
          }}
        >
          {flag}
        </span>
      </div>

      {/* Icon */}
      <div style={{ marginBottom: 10 }}>
        <SectorIcon name={name} size={36} color="#C0C4CC" />
      </div>

      {/* Sector name */}
      <div
        style={{
          fontSize: 15,
          fontWeight: 700,
          color: "#6B7280",
          lineHeight: 1.3,
          marginBottom: 18,
          paddingRight: 36,
        }}
      >
        {name}
      </div>

      {/* Divider */}
      <div style={{ height: 1, background: "#EBEBEB", marginBottom: 16 }} />

      {/* Placeholder stats */}
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "1fr 1fr 1fr",
          marginBottom: 18,
        }}
      >
        <StatCell value="—" label="Plants" dim />
        <StatCell value="—" unit="GW" label="Capacity" dim bordered />
        <StatCell value="—" label="Avg Age" dim bordered />
      </div>

      {/* Coming soon */}
      <div
        style={{
          fontSize: 11,
          color: "#9CA3AF",
          fontStyle: "italic",
          marginTop: "auto",
        }}
      >
        Coming soon
      </div>
    </div>
  );
}
