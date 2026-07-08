"use client";

import React from "react";

interface IconProps {
  size?: number;
  color?: string;
}

// =============================================================================
// Sector icons — 32×32 viewBox. Used in deep-dive page headers.
// To add a sector icon: define a new exported function below.
// =============================================================================

export function SolarIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="12" r="4" fill={color} opacity="0.2" stroke={color} strokeWidth="1.5" />
      {[0,45,90,135,180,225,270,315].map((deg) => {
        const r1 = 6, r2 = 9;
        const rad = (deg * Math.PI) / 180;
        return (
          <line key={deg}
            x1={16 + r1 * Math.cos(rad)} y1={12 + r1 * Math.sin(rad)}
            x2={16 + r2 * Math.cos(rad)} y2={12 + r2 * Math.sin(rad)}
            stroke={color} strokeWidth="1.5" strokeLinecap="round" />
        );
      })}
      <rect x="4" y="22" width="24" height="7" rx="1" fill={color} opacity="0.12" stroke={color} strokeWidth="1.3" />
      <line x1="12" y1="22" x2="12" y2="29" stroke={color} strokeWidth="1" opacity="0.5" />
      <line x1="20" y1="22" x2="20" y2="29" stroke={color} strokeWidth="1" opacity="0.5" />
      <line x1="4" y1="25.5" x2="28" y2="25.5" stroke={color} strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

export function HydroIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="3" y="18" width="26" height="4" rx="1" fill={color} opacity="0.15" />
      <rect x="3" y="18" width="26" height="4" rx="1" stroke={color} strokeWidth="1.5" />
      <path d="M3 14 Q7 10 11 14 Q15 18 19 14 Q23 10 29 14" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" />
      <path d="M3 17 Q7 13 11 17 Q15 21 19 17 Q23 13 29 17" stroke={color} strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.4" />
      <rect x="13" y="22" width="6" height="6" rx="1" fill={color} opacity="0.2" stroke={color} strokeWidth="1.2" />
      <line x1="16" y1="22" x2="16" y2="28" stroke={color} strokeWidth="1" opacity="0.5" />
    </svg>
  );
}

export function WindIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <line x1="16" y1="14" x2="16" y2="30" stroke={color} strokeWidth="2" strokeLinecap="round" />
      <circle cx="16" cy="14" r="2" fill={color} opacity="0.3" stroke={color} strokeWidth="1.2" />
      <path d="M16 12 C15 8 12 5 14 3 C16 1 17 5 16 12Z" fill={color} opacity="0.7" />
      <path d="M18 15 C22 14 26 12 27 14 C28 16 24 17 18 15Z" fill={color} opacity="0.5" />
      <path d="M14 16 C10 18 7 20 6 18 C5 16 9 14 14 16Z" fill={color} opacity="0.35" />
    </svg>
  );
}

export function WindOffshoreIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {/* Turbine */}
      <line x1="16" y1="14" x2="16" y2="24" stroke={color} strokeWidth="1.8" strokeLinecap="round" />
      <circle cx="16" cy="14" r="1.8" fill={color} opacity="0.3" stroke={color} strokeWidth="1.1" />
      <path d="M16 12 C15 8 12 6 14 4 C16 2 17 6 16 12Z" fill={color} opacity="0.7" />
      <path d="M18 15 C22 14 25 13 26 15 C26.5 16.5 24 17 18 15Z" fill={color} opacity="0.5" />
      <path d="M14 16 C10 17 7 19 6 17 C5.5 15.5 9 15 14 16Z" fill={color} opacity="0.35" />
      {/* Water */}
      <path d="M2 26 Q6 24 10 26 Q14 28 18 26 Q22 24 26 26 Q29 27 30 26" stroke={color} strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.6" />
      <path d="M2 29 Q6 27 10 29 Q14 31 18 29 Q22 27 26 29 Q29 30 30 29" stroke={color} strokeWidth="1" fill="none" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

export function NuclearIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <circle cx="16" cy="16" r="3.5" fill={color} opacity="0.25" stroke={color} strokeWidth="1.4" />
      <ellipse cx="16" cy="16" rx="10" ry="4" stroke={color} strokeWidth="1.2" opacity="0.7" />
      <ellipse cx="16" cy="16" rx="10" ry="4" stroke={color} strokeWidth="1.2" opacity="0.5" transform="rotate(60 16 16)" />
      <ellipse cx="16" cy="16" rx="10" ry="4" stroke={color} strokeWidth="1.2" opacity="0.35" transform="rotate(120 16 16)" />
    </svg>
  );
}

export function CoalIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="5" y="14" width="8" height="14" rx="1" fill={color} opacity="0.15" stroke={color} strokeWidth="1.3" />
      <rect x="19" y="18" width="8" height="10" rx="1" fill={color} opacity="0.15" stroke={color} strokeWidth="1.3" />
      <path d="M9 14 C9 10 12 9 11 6 C10 3 8 3 8 1" stroke={color} strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.5" />
      <path d="M23 18 C23 14 26 13 25 10" stroke={color} strokeWidth="1.3" fill="none" strokeLinecap="round" opacity="0.35" />
    </svg>
  );
}

export function OilGasIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {/* Flame */}
      <path d="M16 28 C10 28 7 23 8 18 C9 14 12 13 12 10 C12 7 13 5 16 3 C16 6 17 7 19 8 C21 9 22 12 21 15 C23 13 23 10 22 8 C25 11 26 16 24 20 C23 24 20 28 16 28Z"
        fill={color} opacity="0.2" stroke={color} strokeWidth="1.3" strokeLinejoin="round" />
      <path d="M16 25 C13 25 12 22 13 19 C14 17 15 16 16 14 C17 16 18 17 18 20 C19 18 18 16 17 14 C19 16 20 19 19 22 C18.5 24 17 25 16 25Z"
        fill={color} opacity="0.5" />
    </svg>
  );
}

export function LngExportIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {/* Tank */}
      <rect x="6" y="10" width="20" height="14" rx="3" fill={color} opacity="0.15" stroke={color} strokeWidth="1.4" />
      <line x1="6" y1="17" x2="26" y2="17" stroke={color} strokeWidth="1.1" opacity="0.4" />
      {/* Outflow arrow */}
      <line x1="22" y1="14" x2="29" y2="14" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <polyline points="27,12 29,14 27,16" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      {/* Base */}
      <line x1="4" y1="27" x2="28" y2="27" stroke={color} strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
    </svg>
  );
}

export function LngImportIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      <rect x="6" y="10" width="20" height="14" rx="3" fill={color} opacity="0.15" stroke={color} strokeWidth="1.4" />
      <line x1="6" y1="17" x2="26" y2="17" stroke={color} strokeWidth="1.1" opacity="0.4" />
      {/* Inflow arrow */}
      <line x1="3" y1="14" x2="10" y2="14" stroke={color} strokeWidth="1.5" strokeLinecap="round" />
      <polyline points="8,12 10,14 8,16" stroke={color} strokeWidth="1.5" fill="none" strokeLinecap="round" strokeLinejoin="round" />
      <line x1="4" y1="27" x2="28" y2="27" stroke={color} strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
    </svg>
  );
}

export function SteelIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {/* Blast furnace shape */}
      <path d="M10 6 L22 6 L24 14 L22 26 L10 26 L8 14 Z" fill={color} opacity="0.18" stroke={color} strokeWidth="1.4" strokeLinejoin="round" />
      {/* Top vent */}
      <rect x="13" y="2" width="6" height="4" rx="1" fill={color} opacity="0.25" stroke={color} strokeWidth="1.2" />
      {/* Inner glow */}
      <ellipse cx="16" cy="20" rx="4" ry="3" fill={color} opacity="0.45" />
      {/* Base */}
      <line x1="6" y1="28" x2="26" y2="28" stroke={color} strokeWidth="1.5" opacity="0.5" strokeLinecap="round" />
    </svg>
  );
}

export function CementIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {/* Rotary kiln — tilted cylinder */}
      <ellipse cx="9" cy="11" rx="3" ry="4" fill={color} opacity="0.18" stroke={color} strokeWidth="1.3" transform="rotate(-20 9 11)" />
      <path d="M6 13 L24 25" stroke={color} strokeWidth="1.5" opacity="0.3" />
      <path d="M12 9 L28 21" stroke={color} strokeWidth="1.5" opacity="0.3" />
      <ellipse cx="25" cy="23" rx="3" ry="4" fill={color} opacity="0.18" stroke={color} strokeWidth="1.3" transform="rotate(-20 25 23)" />
      {/* Support */}
      <line x1="9" y1="28" x2="12" y2="22" stroke={color} strokeWidth="1.2" opacity="0.4" />
      <line x1="22" y1="28" x2="24" y2="26" stroke={color} strokeWidth="1.2" opacity="0.4" />
    </svg>
  );
}

export function EthyleneIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {/* Molecule — two carbons + bond */}
      <circle cx="11" cy="16" r="4" fill={color} opacity="0.18" stroke={color} strokeWidth="1.4" />
      <circle cx="21" cy="16" r="4" fill={color} opacity="0.18" stroke={color} strokeWidth="1.4" />
      <line x1="15" y1="15" x2="17" y2="15" stroke={color} strokeWidth="1.5" />
      <line x1="15" y1="17" x2="17" y2="17" stroke={color} strokeWidth="1.5" />
      {/* H atoms */}
      <circle cx="6" cy="10" r="1.6" stroke={color} strokeWidth="1" opacity="0.5" />
      <circle cx="6" cy="22" r="1.6" stroke={color} strokeWidth="1" opacity="0.5" />
      <circle cx="26" cy="10" r="1.6" stroke={color} strokeWidth="1" opacity="0.5" />
      <circle cx="26" cy="22" r="1.6" stroke={color} strokeWidth="1" opacity="0.5" />
      <line x1="8" y1="11" x2="9" y2="13.5" stroke={color} strokeWidth="1" opacity="0.4" />
      <line x1="8" y1="21" x2="9" y2="18.5" stroke={color} strokeWidth="1" opacity="0.4" />
      <line x1="24" y1="11" x2="23" y2="13.5" stroke={color} strokeWidth="1" opacity="0.4" />
      <line x1="24" y1="21" x2="23" y2="18.5" stroke={color} strokeWidth="1" opacity="0.4" />
    </svg>
  );
}

export function DataCentersIcon({ size = 32, color = "#CC0000" }: IconProps) {
  const s = size;
  return (
    <svg width={s} height={s} viewBox="0 0 32 32" fill="none" aria-hidden="true">
      {[4, 12, 20].map((y) => (
        <g key={y}>
          <rect x="4" y={y} width="24" height="6" rx="1" fill={color} opacity="0.1" stroke={color} strokeWidth="1.2" />
          <circle cx="9" cy={y + 3} r="1.2" fill={color} opacity="0.6" />
          <rect x="13" y={y + 2} width="10" height="2" rx="0.5" fill={color} opacity="0.3" />
        </g>
      ))}
    </svg>
  );
}
