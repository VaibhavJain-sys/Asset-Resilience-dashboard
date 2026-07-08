"use client";

import { useState } from "react";
import TileGrid from "@/app/components/deep/TileGrid";
import SectorDeepDive from "@/app/components/deep/SectorDeepDive";
import { SECTOR_CONFIGS } from "@/app/components/deep/sectorConfigs";

export default function DeepDivePanel() {
  const [selected, setSelected] = useState<string | null>(null);

  function handleSelect(name: string) {
    if (!SECTOR_CONFIGS[name]) return;  // safety: only open if config exists
    setSelected(name);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function handleBack() {
    setSelected(null);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  if (selected && SECTOR_CONFIGS[selected]) {
    return <SectorDeepDive config={SECTOR_CONFIGS[selected]} onBack={handleBack} />;
  }

  return <TileGrid onSelect={handleSelect} />;
}
