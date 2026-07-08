"use client";

import { useState, useEffect } from "react";
import AppHeader from "@/app/components/AppHeader";
import FilterBar from "@/app/components/FilterBar";
import MacroPanel from "@/app/components/macro/MacroPanel";
import DeepDivePanel from "@/app/components/deep/DeepDivePanel";
import { useFilterStore } from "@/lib/state";
import { decodeStateFromQuery } from "@/lib/urlState";

export default function Page() {
  const [activeTab, setActiveTab] = useState<"macro" | "deep">("macro");
  const { setSelectedSectors, setView, setSelectedRegions } = useFilterStore();

  // On first mount, read URL params (if any) and hydrate the filter store.
  // This is what makes the Share → Copy Link feature actually useful:
  // pasting a shared URL into a new tab restores the exact dashboard view.
  useEffect(() => {
    if (typeof window === "undefined") return;
    const decoded = decodeStateFromQuery(window.location.search);
    if (!decoded) return;
    if (decoded.selectedSectors) setSelectedSectors(decoded.selectedSectors);
    if (decoded.view) setView(decoded.view);
    if (decoded.selectedRegions) setSelectedRegions(decoded.selectedRegions);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <div style={{ minHeight: "100vh", background: "#FFFFFF" }}>
      <AppHeader activeTab={activeTab} onTabChange={setActiveTab} />
      {activeTab === "macro" && <FilterBar />}
      <main
        data-export-root
        style={{ maxWidth: 1480, margin: "0 auto", padding: "30px 28px 56px" }}
      >
        {activeTab === "macro" ? <MacroPanel /> : <DeepDivePanel />}
      </main>
    </div>
  );
}
