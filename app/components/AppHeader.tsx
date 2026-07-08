"use client";

import { useState, useRef, useEffect } from "react";
import { useFilterStore } from "@/lib/state";
import { buildShareableUrl } from "@/lib/urlState";
import { downloadAllSectorDataAsCsv, printDashboard, downloadDashboardAsPng } from "@/lib/exportShare";

interface AppHeaderProps {
  activeTab: "macro" | "deep";
  onTabChange: (tab: "macro" | "deep") => void;
}

export default function AppHeader({ activeTab, onTabChange }: AppHeaderProps) {
  return (
    <header
      style={{
        position: "sticky",
        top: 0,
        zIndex: 100,
        height: 52,
        background: "#F9FAFB",
        borderBottom: "1px solid #E5E7EB",
        display: "flex",
        alignItems: "center",
        padding: "0 24px",
        gap: 0,
      }}
    >
      {/* Brand block */}
      <div style={{ display: "flex", alignItems: "center", gap: 8, flexShrink: 0 }}>
        <div style={{ width: 7, height: 7, background: "#CC0000", flexShrink: 0 }} />
        <span
          style={{
            fontSize: 13,
            fontWeight: 700,
            letterSpacing: "0.1em",
            textTransform: "uppercase",
            color: "#111827",
          }}
        >
          Asset Resilience Dashboard
        </span>
        <div style={{ width: 1, height: 28, background: "#E5E7EB", marginLeft: 16, marginRight: 4 }} />
      </div>

      {/* Tabs */}
      <nav style={{ display: "flex", alignItems: "stretch", height: "100%", marginLeft: 4 }}>
        {(["macro", "deep"] as const).map((tab) => {
          const label = tab === "macro" ? "Cross-sector" : "Sector deep-dive";
          const isActive = activeTab === tab;
          return (
            <button
              key={tab}
              onClick={() => onTabChange(tab)}
              style={{
                padding: "0 22px",
                fontSize: 13,
                fontWeight: isActive ? 600 : 500,
                color: isActive ? "#CC0000" : "#6B7280",
                background: "transparent",
                border: "none",
                borderBottom: isActive ? "2px solid #CC0000" : "2px solid transparent",
                cursor: "pointer",
                transition: "color 0.15s, border-color 0.15s",
                outline: "none",
                fontFamily: "inherit",
              }}
              onMouseEnter={(e) => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = "#1F2937";
              }}
              onMouseLeave={(e) => {
                if (!isActive) (e.currentTarget as HTMLButtonElement).style.color = "#6B7280";
              }}
            >
              {label}
            </button>
          );
        })}
      </nav>

      {/* Spacer */}
      <div style={{ flex: 1 }} />

      {/* Action buttons */}
      <div style={{ display: "flex", gap: 8 }}>
        <ExportMenu />
        <ShareMenu />
      </div>
    </header>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Export dropdown
// ─────────────────────────────────────────────────────────────────────────────
function ExportMenu() {
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const wrapRef = useRef<HTMLDivElement>(null);

  useOutsideClick(wrapRef, () => setOpen(false));

  const handleCsv = () => {
    setOpen(false);
    setBusy("csv");
    try {
      downloadAllSectorDataAsCsv();
    } finally {
      setTimeout(() => setBusy(null), 400);
    }
  };

  const handlePrint = () => {
    setOpen(false);
    printDashboard();
  };

  const handlePng = async () => {
    setOpen(false);
    setBusy("png");
    try {
      await downloadDashboardAsPng();
    } catch (e) {
      console.error("PNG export failed:", e);
      alert("Couldn't generate the PNG. Try again, or use Print → Save as PDF as a fallback.");
    } finally {
      setBusy(null);
    }
  };

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <GhostButton onClick={() => setOpen((v) => !v)}>
        {busy === "png" ? "Capturing…" : "Export ▾"}
      </GhostButton>
      {open && (
        <DropdownMenu>
          <DropdownItem onClick={handleCsv} title="Download all 13 sectors x metrics as CSV">
            <span style={{ fontWeight: 600 }}>Download CSV</span>
            <small style={dropdownSub}>All sector + risk + lifecycle data</small>
          </DropdownItem>
          <DropdownItem onClick={handlePrint} title="Open the browser's print dialog (Save as PDF)">
            <span style={{ fontWeight: 600 }}>Print / Save as PDF</span>
            <small style={dropdownSub}>Uses your browser's native print</small>
          </DropdownItem>
          <DropdownItem onClick={handlePng} title="Capture the current view as a PNG image">
            <span style={{ fontWeight: 600 }}>Export as PNG image</span>
            <small style={dropdownSub}>For pasting into slides / docs</small>
          </DropdownItem>
        </DropdownMenu>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Share dropdown
// ─────────────────────────────────────────────────────────────────────────────
function ShareMenu() {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const { selectedSectors, view, selectedRegions } = useFilterStore();

  useOutsideClick(wrapRef, () => setOpen(false));

  const handleCopy = async () => {
    const url = buildShareableUrl({ selectedSectors, view, selectedRegions });
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    } catch (e) {
      window.prompt("Copy this URL:", url);
    } finally {
      setOpen(false);
    }
  };

  const handleEmail = () => {
    const url = buildShareableUrl({ selectedSectors, view, selectedRegions });
    const subject = encodeURIComponent("Asset Resilience Dashboard - shared view");
    const body = encodeURIComponent(
      `Have a look at the dashboard view I've put together:\n\n${url}\n\n- Sent from Asset Resilience Dashboard`
    );
    window.location.href = `mailto:?subject=${subject}&body=${body}`;
    setOpen(false);
  };

  return (
    <div ref={wrapRef} style={{ position: "relative" }}>
      <GhostButton onClick={() => setOpen((v) => !v)}>
        {copied ? "✓ Copied" : "Share ▾"}
      </GhostButton>
      {open && (
        <DropdownMenu>
          <DropdownItem onClick={handleCopy} title="Copy a link to this exact view (with active filters)">
            <span style={{ fontWeight: 600 }}>Copy link</span>
            <small style={dropdownSub}>Filter state baked in</small>
          </DropdownItem>
          <DropdownItem onClick={handleEmail} title="Open your email client with the link pre-filled">
            <span style={{ fontWeight: 600 }}>Email link</span>
            <small style={dropdownSub}>Opens your default mail app</small>
          </DropdownItem>
        </DropdownMenu>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Small UI primitives
// ─────────────────────────────────────────────────────────────────────────────
function GhostButton({
  children,
  onClick,
}: {
  children: React.ReactNode;
  onClick?: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        background: "transparent",
        border: "1px solid #E5E7EB",
        padding: "6px 12px",
        fontSize: 11.5,
        fontWeight: 600,
        textTransform: "uppercase",
        letterSpacing: "0.04em",
        color: "#1F2937",
        cursor: "pointer",
        fontFamily: "inherit",
        transition: "border-color 0.15s, color 0.15s",
        whiteSpace: "nowrap",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderColor = "#CC0000";
        (e.currentTarget as HTMLButtonElement).style.color = "#CC0000";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.borderColor = "#E5E7EB";
        (e.currentTarget as HTMLButtonElement).style.color = "#1F2937";
      }}
    >
      {children}
    </button>
  );
}

function DropdownMenu({ children }: { children: React.ReactNode }) {
  return (
    <div
      style={{
        position: "absolute",
        top: "calc(100% + 6px)",
        right: 0,
        minWidth: 220,
        background: "#FFFFFF",
        border: "1px solid #E5E7EB",
        boxShadow: "0 6px 24px rgba(0,0,0,0.08)",
        zIndex: 200,
        padding: 4,
      }}
    >
      {children}
    </div>
  );
}

function DropdownItem({
  children,
  onClick,
  title,
}: {
  children: React.ReactNode;
  onClick: () => void;
  title?: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      title={title}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: 2,
        width: "100%",
        padding: "8px 12px",
        background: "transparent",
        border: "none",
        cursor: "pointer",
        textAlign: "left",
        fontFamily: "inherit",
        fontSize: 12.5,
        color: "#1F2937",
        transition: "background 0.1s",
      }}
      onMouseEnter={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "#FAFAFA";
      }}
      onMouseLeave={(e) => {
        (e.currentTarget as HTMLButtonElement).style.background = "transparent";
      }}
    >
      {children}
    </button>
  );
}

const dropdownSub: React.CSSProperties = {
  fontSize: 10.5,
  color: "#6B7280",
  fontWeight: 400,
};

// Click-outside hook
function useOutsideClick(ref: React.RefObject<HTMLDivElement | null>, handler: () => void) {
  useEffect(() => {
    const onDown = (e: MouseEvent) => {
      if (!ref.current) return;
      if (!ref.current.contains(e.target as Node)) handler();
    };
    document.addEventListener("mousedown", onDown);
    return () => document.removeEventListener("mousedown", onDown);
  }, [ref, handler]);
}
