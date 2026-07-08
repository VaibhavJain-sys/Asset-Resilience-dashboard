"use client";

import { useRef, useEffect, useState } from "react";
import { ALL_SECTORS } from "@/lib/data";
import { useFilterStore } from "@/lib/state";
import type { Region, ViewMode } from "@/lib/data";

export default function FilterBar() {
  const { selectedSectors, view, selectedRegions, toggleSector, setView, toggleRegion, setSelectedRegions, setSelectedSectors, resetFilters } = useFilterStore();

  const [sectorOpen, setSectorOpen] = useState(false);
  const [regionOpen, setRegionOpen] = useState(false);
  const sectorRef = useRef<HTMLDivElement>(null);
  const regionRef = useRef<HTMLDivElement>(null);

  // Close dropdowns on outside click
  useEffect(() => {
    function handler(e: MouseEvent) {
      if (sectorRef.current && !sectorRef.current.contains(e.target as Node)) setSectorOpen(false);
      if (regionRef.current && !regionRef.current.contains(e.target as Node)) setRegionOpen(false);
    }
    document.addEventListener("mousedown", handler);
    return () => document.removeEventListener("mousedown", handler);
  }, []);

  const liveSectors = ALL_SECTORS.filter((s) => s.live);
  const numSelected = ALL_SECTORS.filter((s) => s.live && selectedSectors.has(s.name)).length;

  const regionLabel = () => {
    if (selectedRegions.size === 0) return "No region";
    if (selectedRegions.size === 3) return "All regions";
    if (selectedRegions.size === 1) return Array.from(selectedRegions)[0];
    return `${selectedRegions.size} regions`;
  };

  const allRegions: Region[] = ["APAC", "EMEA", "Americas"];

  return (
    <div
      style={{
        position: "sticky",
        top: 52,
        zIndex: 90,
        background: "#F9FAFB",
        borderBottom: "1px solid #E5E7EB",
        padding: "0 24px",
        height: 52,
        display: "flex",
        alignItems: "center",
        gap: 20,
      }}
    >
      {/* Sectors */}
      <div ref={sectorRef} style={{ position: "relative" }}>
        <FilterLabel>SECTORS</FilterLabel>
        <DropdownTrigger onClick={() => setSectorOpen((v) => !v)} isOpen={sectorOpen}>
          {numSelected} of {liveSectors.length} selected
        </DropdownTrigger>
        {sectorOpen && (
          <DropdownPanel style={{ minWidth: 240 }}>
            <div style={{ display: "flex", gap: 8, padding: "4px 2px 8px", borderBottom: "1px solid #E5E7EB", marginBottom: 6 }}>
              <SmallTextBtn
                onClick={() => {
                  setSelectedSectors(new Set(liveSectors.map((s) => s.name)));
                }}
              >
                Select all
              </SmallTextBtn>
              <span style={{ color: "#E5E7EB" }}>|</span>
              <SmallTextBtn onClick={() => setSelectedSectors(new Set())}>Clear</SmallTextBtn>
            </div>
            {ALL_SECTORS.map((sector) => (
              <div
                key={sector.name}
                style={{
                  display: "flex",
                  alignItems: "center",
                  padding: "5px 2px",
                  opacity: sector.live ? 1 : 0.4,
                  cursor: sector.live ? "pointer" : "not-allowed",
                  gap: 8,
                }}
                onClick={() => sector.live && toggleSector(sector.name)}
              >
                <div
                  style={{
                    width: 14,
                    height: 14,
                    border: `1.5px solid ${sector.live && selectedSectors.has(sector.name) ? "#CC0000" : "#9CA3AF"}`,
                    background: sector.live && selectedSectors.has(sector.name) ? "#CC0000" : "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {sector.live && selectedSectors.has(sector.name) && (
                    <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                      <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span style={{ fontSize: 13, color: "#1F2937", flex: 1 }}>{sector.name}</span>
                {!sector.live && (
                  <span style={{ fontSize: 9.5, fontWeight: 600, textTransform: "uppercase", color: "#9CA3AF", letterSpacing: "0.04em" }}>
                    Coming soon
                  </span>
                )}
              </div>
            ))}
          </DropdownPanel>
        )}
      </div>

      <Divider />

      {/* View toggle */}
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <FilterLabel>VIEW</FilterLabel>
        <div style={{ display: "inline-flex", border: "1px solid #E5E7EB" }}>
          {(["Both", "Capacity", "# Plants"] as const).map((pill) => {
            const val: ViewMode = pill === "Both" ? "both" : pill === "Capacity" ? "capacity" : "plants";
            const isActive = view === val;
            return (
              <button
                key={pill}
                onClick={() => setView(val)}
                style={{
                  padding: "5px 14px",
                  fontSize: 12.5,
                  fontWeight: isActive ? 600 : 500,
                  background: isActive ? "#CC0000" : "transparent",
                  color: isActive ? "white" : "#6B7280",
                  border: "none",
                  cursor: "pointer",
                  fontFamily: "inherit",
                  boxShadow: isActive ? "0 1px 3px rgba(204,0,0,0.3)" : "none",
                  transition: "all 0.15s",
                }}
                onMouseEnter={(e) => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = "#1F2937";
                }}
                onMouseLeave={(e) => {
                  if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = "#6B7280";
                }}
              >
                {pill}
              </button>
            );
          })}
        </div>
      </div>

      <Divider />

      {/* Regions */}
      <div ref={regionRef} style={{ position: "relative" }}>
        <FilterLabel>REGION</FilterLabel>
        <DropdownTrigger onClick={() => setRegionOpen((v) => !v)} isOpen={regionOpen}>
          {regionLabel()}
        </DropdownTrigger>
        {regionOpen && (
          <DropdownPanel style={{ minWidth: 180 }}>
            <div style={{ display: "flex", gap: 8, padding: "4px 2px 8px", borderBottom: "1px solid #E5E7EB", marginBottom: 6 }}>
              <SmallTextBtn onClick={() => setSelectedRegions(new Set(allRegions))}>Select all</SmallTextBtn>
              <span style={{ color: "#E5E7EB" }}>|</span>
              <SmallTextBtn onClick={() => setSelectedRegions(new Set())}>Clear</SmallTextBtn>
            </div>
            {allRegions.map((r) => (
              <div
                key={r}
                style={{ display: "flex", alignItems: "center", padding: "5px 2px", cursor: "pointer", gap: 8 }}
                onClick={() => toggleRegion(r)}
              >
                <div
                  style={{
                    width: 14,
                    height: 14,
                    border: `1.5px solid ${selectedRegions.has(r) ? "#CC0000" : "#9CA3AF"}`,
                    background: selectedRegions.has(r) ? "#CC0000" : "white",
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    flexShrink: 0,
                  }}
                >
                  {selectedRegions.has(r) && (
                    <svg width="9" height="7" viewBox="0 0 9 7" fill="none">
                      <path d="M1 3.5L3.5 6L8 1" stroke="white" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" />
                    </svg>
                  )}
                </div>
                <span style={{ fontSize: 13, color: "#1F2937" }}>{r}</span>
              </div>
            ))}
          </DropdownPanel>
        )}
      </div>

      {/* Reset */}
      <div style={{ marginLeft: "auto" }}>
        <button
          onClick={resetFilters}
          style={{
            background: "transparent",
            border: "none",
            fontSize: 11,
            fontWeight: 500,
            color: "#6B7280",
            textDecoration: "underline",
            cursor: "pointer",
            fontFamily: "inherit",
          }}
          onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "#CC0000")}
          onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "#6B7280")}
        >
          Reset filters
        </button>
      </div>
    </div>
  );
}

function FilterLabel({ children }: { children: React.ReactNode }) {
  return (
    <span
      style={{
        fontSize: 13,
        fontWeight: 700,
        letterSpacing: "0.06em",
        textTransform: "uppercase",
        color: "#9CA3AF",
        marginRight: 6,
      }}
    >
      {children}
    </span>
  );
}

function DropdownTrigger({ children, onClick, isOpen }: { children: React.ReactNode; onClick: () => void; isOpen: boolean }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "white",
        border: `1px solid ${isOpen ? "#CC0000" : "#E5E7EB"}`,
        padding: "6px 14px",
        fontSize: 13.5,
        fontWeight: 600,
        color: "#1F2937",
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        cursor: "pointer",
        fontFamily: "inherit",
        transition: "border-color 0.15s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderColor = "#CC0000";
      }}
      onMouseLeave={(e) => {
        if (!isOpen) (e.currentTarget as HTMLButtonElement).style.borderColor = "#E5E7EB";
      }}
    >
      {children}
      <span style={{ fontSize: 10 }}>▾</span>
    </button>
  );
}

function DropdownPanel({ children, style }: { children: React.ReactNode; style?: React.CSSProperties }) {
  return (
    <div
      style={{
        position: "absolute",
        top: "calc(100% + 4px)",
        left: 0,
        background: "white",
        border: "1px solid #E5E7EB",
        padding: "6px 8px",
        boxShadow: "0 8px 24px rgba(0,0,0,0.08)",
        zIndex: 200,
        ...style,
      }}
    >
      {children}
    </div>
  );
}

function SmallTextBtn({ children, onClick }: { children: React.ReactNode; onClick: () => void }) {
  return (
    <button
      onClick={onClick}
      style={{
        background: "transparent",
        border: "none",
        fontSize: 10.5,
        fontWeight: 600,
        textTransform: "lowercase",
        fontVariant: "small-caps",
        color: "#6B7280",
        cursor: "pointer",
        fontFamily: "inherit",
        padding: 0,
      }}
      onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "#CC0000")}
      onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "#6B7280")}
    >
      {children}
    </button>
  );
}

function Divider() {
  return <div style={{ width: 1, height: 18, background: "#E5E7EB", flexShrink: 0 }} />;
}
