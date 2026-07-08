"use client";

// =============================================================================
// Per-sector deep-dive configs. One entry per sector.
//
// The generic <SectorDeepDive config={...} /> reads everything below.
// To edit copy for a sector, change its block here.
// Plant-size bucket %s (under `plantSize`) are NOT in JSON yet — they're
// per-sector estimates kept here until the schema extends.
// =============================================================================

import { SectorDeepDiveConfig } from "@/app/components/deep/SectorDeepDive";
import {
  SolarIcon, HydroIcon, WindIcon, WindOffshoreIcon, NuclearIcon, CoalIcon,
  OilGasIcon, LngExportIcon, LngImportIcon, SteelIcon, CementIcon, EthyleneIcon,
  DataCentersIcon,
} from "@/app/components/deep/SectorIcons";

// Standard size-bucket legends used across multiple sectors
const MW_PLANT_SIZE_LEGEND = [
  { color: "#FBEFC0", label: "Small (<100 MW)" },
  { color: "#F2DC8C", label: "Mid (100-500 MW)" },
  { color: "#E8C547", label: "Large (500-1,000 MW)" },
  { color: "#BF8F00", label: "Mega (1,000+ MW)" },
];

const LNG_SIZE_LEGEND = [
  { color: "#FBEFC0", label: "Small (<2 mtpa)" },
  { color: "#F2DC8C", label: "Mid (2-5 mtpa)" },
  { color: "#E8C547", label: "Large (5-10 mtpa)" },
  { color: "#BF8F00", label: "Mega (10+ mtpa)" },
];

const STEEL_SIZE_LEGEND = [
  { color: "#FBEFC0", label: "Small (<1 Mt/yr)" },
  { color: "#F2DC8C", label: "Mid (1-3 Mt/yr)" },
  { color: "#E8C547", label: "Large (3-8 Mt/yr)" },
  { color: "#BF8F00", label: "Mega (8+ Mt/yr)" },
];

const CEMENT_SIZE_LEGEND = [
  { color: "#FBEFC0", label: "Small (<1 Mt/yr)" },
  { color: "#F2DC8C", label: "Mid (1-3 Mt/yr)" },
  { color: "#E8C547", label: "Large (3-5 Mt/yr)" },
  { color: "#BF8F00", label: "Mega (5+ Mt/yr)" },
];

const ETHYLENE_SIZE_LEGEND = [
  { color: "#FBEFC0", label: "Small (<500 Kt/yr)" },
  { color: "#F2DC8C", label: "Mid (500-1,000 Kt/yr)" },
  { color: "#E8C547", label: "Large (1,000-1,500 Kt/yr)" },
  { color: "#BF8F00", label: "Mega (1,500+ Kt/yr)" },
];

const DC_SIZE_LEGEND = [
  { color: "#FBEFC0", label: "Small (<5 MW)" },
  { color: "#F2DC8C", label: "Mid (5-25 MW)" },
  { color: "#E8C547", label: "Large (25-100 MW)" },
  { color: "#BF8F00", label: "Hyperscale (100+ MW)" },
];

// -----------------------------------------------------------------------------
// SOLAR (preserved from existing SolarDeepDive)
// -----------------------------------------------------------------------------
export const solarConfig: SectorDeepDiveConfig = {
  sectorId: "solar",
  displayName: "Solar",
  iconSvg: <SolarIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "GW",
  capacityIsMW: true,
  refurbCycleSubLabel: "Panel/inverter replacement",
  ageBucketFootnote: "Solar lifecycle thresholds: <10 yrs (new), >10 yrs (ageing). Upcoming = pre-commissioning pipeline.",
  regionalSplitFootnote: "APAC avg plant size = 56 MW vs. Americas 35 MW vs. EMEA 24 MW. APAC's plant base skews materially larger than EMEA's distributed-heavy mix.",
  ageByRegionCallout: "All regions dominated by new fleet (<10 yrs); Americas has the highest upcoming share",
  ageByRegionFootnote: "Solar fleet is uniformly young across all regions. Americas has a slightly higher pipeline share reflecting newer market development activity.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For solar assets, the moment that matters and the right action depends on where each plant sits in its lifecycle. Upcoming projects offer a low-cost design choice, while the maturing fleet demands proactive intervention ahead of the first repowering cycle. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For solar, resilience is locked in at design: site selection above flood zones, hail-resistant module glass, robust racking and tracker systems, and balance-of-system specs rated for local climate extremes. Retrofitting any of these post-commissioning is rarely economic. Window closes at financial investment decision.",
  archetypeCard2Description: "The vast majority of the solar fleet is still within its first operating decade. Assets are functioning but haven't yet reached the natural intervention trigger. Resilience must be proactively addressed through monitoring, module-level hardening assessments, and climate-stress modelling before the inverter and panel replacement window opens.",
  archetypeCard3Description: "Older solar assets are approaching or past the first major component replacement cycle. Bundle resilience upgrades — improved panel specs, racking reinforcement, thermal management — into the repowering or life-extension decision. The economic window is narrow but the cost of inaction compounds.",
  archetypeCard4Description: "Solar assets independently certified under IFC Performance Standards or IEC standards for climate and environmental resilience have already embedded verified resilience into their design and operations. No incremental action is required; the focus is on maintaining certification status through operational monitoring.",
  certName: "IFC PS / IEC Certification",
  certSub: "Independent third-party verification",
  plantSize: { plants: [62, 28, 7, 3], capacity: [12, 41, 25, 22] },
  plantSizeCallout: "Solar fleet is overwhelmingly small-to-mid scale; the largest plants hold outsized capacity share",
  plantSizeFootnote: "The distributed nature of solar means small plants dominate count, but mid-to-large utility-scale assets hold most capacity and are the primary hardening focus.",
  plantSizeLegend: MW_PLANT_SIZE_LEGEND,
  regionCapacityFootnote: "Solar capacity is overwhelmingly in pipeline or new operating state across all regions, reflecting the sector's rapid recent growth.",
};

// -----------------------------------------------------------------------------
// HYDROPOWER (preserved from existing HydroDeepDive)
// -----------------------------------------------------------------------------
export const hydropowerConfig: SectorDeepDiveConfig = {
  sectorId: "hydropower",
  displayName: "Hydropower",
  iconSvg: <HydroIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "GW",
  capacityIsMW: true,
  refurbCycleSubLabel: "Turbine and generator overhaul",
  ageBucketFootnote: "Hydro lifecycle thresholds: <25 yrs (new), >25 yrs (ageing). Upcoming = pre-commissioning pipeline.",
  regionalSplitCallout: "APAC commands the majority of global capacity — three times larger than Americas or EMEA",
  regionalSplitFootnote: "APAC avg plant size = 499 MW vs. Americas 363 MW vs. EMEA 226 MW. APAC skews to mega projects.",
  ageByRegionCallout: "Americas & EMEA carry the oldest plant concentrations; APAC's mix is newer with more upcoming pipeline",
  ageByRegionFootnote: "The majority of plants >25 years old globally sit in Americas and EMEA. APAC's plant count is newer with more upcoming pipeline.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For hydropower assets, the moment that matters and the right action depends on where each plant sits in its lifecycle. Upcoming projects offer a low-cost design choice, while ageing assets demand a reshaping of the replacement decision. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For hydropower, resilience is a civil-engineering choice embedded through dam height, spillway capacity, intake design, and flood-resilient site selection. Once concrete is poured, retrofit costs multiply. Window closes at financial investment decision.",
  archetypeCard2Description: "Asset is operational but decades away from a turbine or spillway refurbishment trigger. Resilience must be addressed proactively through dam safety upgrades, real-time monitoring, and climate-stress modelling, despite no immediate economic case for intervention.",
  archetypeCard3Description: "Two paths: bundle resilience upgrades into the next major turbine/spillway refurbishment, or act immediately. Older dams face escalating exposure to extreme flood events, sediment accumulation, and shifting hydrology. Replacement vs. life-extension must be a decisive, strategic choice.",
  archetypeCard4Description: "Plants whose dam safety, environmental flow management, and climate-resilient design have been verified through independent third-party certification (e.g., the Hydropower Sustainability Standard, or HSS), confirming alignment with internationally agreed sustainability and resilience criteria.",
  certName: "Hydropower Sustainability Standard",
  certSub: "Independent third-party verification",
  plantSize: { plants: [44, 36, 8, 13], capacity: [6, 19, 13, 61] },
  plantSizeCallout: "Mega plants make up only 13% of count but carry 61% of global capacity — a clear hardening focus area",
  plantSizeFootnote: "Mega plants average 1,848 MW each. The smallest 44% of plants by count hold just 6% of capacity, while the largest 13% hold 61%.",
  plantSizeLegend: MW_PLANT_SIZE_LEGEND,
  regionCapacityCallout: "APAC's pipeline dominates regional capacity; EMEA and Americas carry the bulk in assets >25 years old",
  regionCapacityFootnote: "APAC pipeline dominates due to large-scale new hydro projects. EMEA and Americas refurb risk is concentrated in the legacy operating fleet.",
};

// -----------------------------------------------------------------------------
// WIND — ONSHORE
// -----------------------------------------------------------------------------
export const windOnshoreConfig: SectorDeepDiveConfig = {
  sectorId: "wind_onshore",
  displayName: "Wind — Onshore",
  iconSvg: <WindIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "GW",
  capacityIsMW: true,
  refurbCycleSubLabel: "Blade & gearbox overhaul",
  ageBucketFootnote: "Onshore wind lifecycle thresholds: <10 yrs (new), >10 yrs (ageing). Upcoming = pre-commissioning pipeline.",
  regionalSplitFootnote: "Regional mix reflects mature European markets, large-scale Chinese expansion, and rapid Americas growth.",
  ageByRegionFootnote: "Onshore wind has near-equal splits of new, ageing, and upcoming plants — uniquely positioned for combined repowering + pipeline-stage hardening activity.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For onshore wind, the moment that matters and the right action depends on where each plant sits in its lifecycle. With a 10-year intervention cycle, the fleet contains roughly equal shares of upcoming, mid-life, and refurb-due assets — each calling for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For onshore wind, resilience is locked in at design: site selection, turbine class selection (IEC class for wind speeds), foundation engineering, and balance-of-plant for local climate extremes. Once towers are up and turbines are commissioned, retrofitting is rarely economic. Window closes at financial investment decision.",
  archetypeCard2Description: "A meaningful share of the onshore wind fleet is within its first operating decade. Assets are functioning but haven't yet reached the major component replacement trigger. Resilience must be proactively addressed through condition monitoring, blade inspections, and climate-stress modelling before the blade and gearbox replacement window opens.",
  archetypeCard3Description: "Older onshore wind assets are at or past their first major component replacement cycle. Bundle resilience upgrades — newer blade designs, upgraded gearboxes, control system retrofits — into the repowering decision. Many sites also face repower-vs-decommission strategic choices.",
  archetypeCard4Description: "Onshore wind assets independently certified under IEC standards (IEC 61400 series) for design, climate exposure, and structural integrity have already embedded verified resilience into design and operations. No incremental action is required; focus is on maintaining certification status through operational monitoring.",
  certName: "IEC 61400 Certification",
  certSub: "Independent third-party verification",
  plantSize: { plants: [55, 30, 10, 5], capacity: [15, 35, 30, 20] },
  plantSizeCallout: "Onshore wind fleet skews small-to-mid scale; mega projects (1+ GW) hold disproportionate capacity",
  plantSizeFootnote: "Smaller wind farms dominate count but utility-scale and mega projects carry most capacity. Larger farms are typically newer and have higher modern-design content.",
  plantSizeLegend: MW_PLANT_SIZE_LEGEND,
  regionCapacityFootnote: "Capacity distribution closely tracks plant count; refurb-due capacity is concentrated in mature European and US markets.",
};

// -----------------------------------------------------------------------------
// WIND — OFFSHORE
// -----------------------------------------------------------------------------
export const windOffshoreConfig: SectorDeepDiveConfig = {
  sectorId: "wind_offshore",
  displayName: "Wind — Offshore",
  iconSvg: <WindOffshoreIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "GW",
  capacityIsMW: true,
  refurbCycleSubLabel: "Blade & subsea component overhaul",
  ageBucketFootnote: "Offshore wind lifecycle thresholds: <10 yrs (new), >10 yrs (ageing). Upcoming = pre-commissioning pipeline. The fleet is overwhelmingly pre-commissioning.",
  regionalSplitFootnote: "EMEA (esp. North Sea) leads the operating fleet; APAC and Americas dominate the upcoming pipeline.",
  ageByRegionCallout: "Pipeline dominates in every region — offshore wind is overwhelmingly an upcoming-build story",
  ageByRegionFootnote: "Offshore wind is in a build phase globally. Existing operating capacity is concentrated in EMEA; APAC and Americas are scaling rapidly.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For offshore wind, the moment that matters and the right action depends on where each plant sits in its lifecycle. With ~75% of the fleet still upcoming, design-stage resilience is the dominant lever. The small operating base faces uniquely harsh marine conditions and requires intensive monitoring. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For offshore wind, resilience is locked in at design: turbine class, foundation type (monopile vs jacket vs floating), cable burial depth, met-ocean specs for storm and wave loading. Subsea retrofits are extraordinarily expensive — design errors compound through 25+ years of operation. Window closes at financial investment decision.",
  archetypeCard2Description: "The small operating offshore wind fleet sits in the most aggressive marine environments. Even early-life assets need intensive monitoring of foundations, cables, and corrosion. Climate-stress modelling for storm intensification is critical given the long path to first major intervention.",
  archetypeCard3Description: "A small fraction of offshore wind assets have reached the first major component cycle. Refurb decisions are particularly high-stakes given marine logistics costs. Bundle blade, gearbox, and inter-array cable upgrades into a single mobilization window where economically possible.",
  archetypeCard4Description: "Offshore wind assets independently certified under IEC 61400-3 for marine-specific structural integrity and DNV standards for offshore engineering have already embedded verified resilience. Focus is on maintaining certification status and structural-health monitoring data continuity.",
  certName: "IEC 61400-3 / DNV Certification",
  certSub: "Independent third-party verification",
  plantSize: { plants: [25, 35, 25, 15], capacity: [5, 20, 35, 40] },
  plantSizeCallout: "Offshore wind skews mid-to-mega; project sizes are systematically larger than onshore",
  plantSizeFootnote: "Offshore wind project sizes have increased rapidly. The largest 15% of projects hold 40% of capacity — concentration is rising as projects move farther offshore.",
  plantSizeLegend: MW_PLANT_SIZE_LEGEND,
  regionCapacityFootnote: "Pipeline capacity dominates in all regions reflecting the global build-out phase; APAC and EMEA lead.",
};

// -----------------------------------------------------------------------------
// NUCLEAR
// -----------------------------------------------------------------------------
export const nuclearConfig: SectorDeepDiveConfig = {
  sectorId: "nuclear",
  displayName: "Nuclear",
  iconSvg: <NuclearIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "GW",
  capacityIsMW: true,
  refurbCycleSubLabel: "Major component overhaul / SLR",
  ageBucketFootnote: "Nuclear lifecycle thresholds: <30 yrs (new), >30 yrs (ageing). Upcoming = pre-commissioning pipeline.",
  regionalSplitFootnote: "EMEA (esp. France) and Americas (esp. US) dominate the operating fleet; APAC leads the upcoming build-out.",
  ageByRegionFootnote: "Existing operating capacity is concentrated in EMEA and Americas; APAC is the dominant pipeline region.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For nuclear assets, the moment that matters and the right action depends on where each plant sits in its lifecycle. Long-cycle assets demand decade-ahead planning for refurbishment, life extension, and decommissioning. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For nuclear, resilience is locked in at design through site selection (seismic, flood, security), containment specs, cooling water sources, and balance-of-plant for climate extremes. Post-Fukushima specifications meaningfully changed the design standard. Retrofitting is enormously expensive — window closes at financial investment decision and licensing.",
  archetypeCard2Description: "Mid-life nuclear assets are functioning but face mounting questions of subsequent license renewal (SLR), components vendor support, and climate-driven cooling water risk. Resilience must be addressed proactively through regular ISI/IST programs and climate-stress reviews well before the major component window opens.",
  archetypeCard3Description: "Older nuclear assets face strategic choices: subsequent license renewal (60→80 yrs), decommissioning, or new-build replacement. Bundle resilience reviews — particularly climate-adapted cooling, flood defences, and grid resilience — into the SLR business case. Decisions made now define the next 20 years.",
  archetypeCard4Description: "Nuclear assets certified under IAEA, regulator-specific (NRC, ASN, etc.), and operator excellence standards (WANO) have embedded verified resilience across design, operations, and emergency preparedness. Focus is on continuous improvement and operational experience integration.",
  certName: "IAEA / WANO Standards",
  certSub: "Regulator and peer-review verification",
  plantSize: { plants: [10, 35, 40, 15], capacity: [3, 25, 47, 25] },
  plantSizeCallout: "Nuclear is a mega-plant sector; large plants (>1 GW) dominate both count and capacity",
  plantSizeFootnote: "Single-unit reactors typically 0.5–1.5 GW; multi-unit sites push the largest projects above 5 GW. Project size has increased over time.",
  plantSizeLegend: MW_PLANT_SIZE_LEGEND,
  regionCapacityFootnote: "Operating capacity concentrated in EMEA and Americas; APAC pipeline reshapes the next two decades of capacity distribution.",
};

// -----------------------------------------------------------------------------
// COAL
// -----------------------------------------------------------------------------
export const coalConfig: SectorDeepDiveConfig = {
  sectorId: "coal",
  displayName: "Coal",
  iconSvg: <CoalIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "GW",
  capacityIsMW: true,
  refurbCycleSubLabel: "Boiler / turbine major overhaul",
  ageBucketFootnote: "Coal lifecycle thresholds: <30 yrs (new), >30 yrs (ageing). Upcoming = announced / pre-construction / construction.",
  regionalSplitFootnote: "APAC dominates both operating and upcoming coal capacity. EMEA and Americas are in fleet retirement mode.",
  ageByRegionCallout: "APAC fleet is younger and still adding capacity; EMEA and Americas are dominated by ageing assets",
  ageByRegionFootnote: "Coal lifecycle trajectories diverge sharply by region: APAC continues adding; EMEA and Americas have stopped building and are retiring.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For coal assets, the moment that matters and the right action depends on where each plant sits in its lifecycle — and increasingly on the retirement-or-extend decision shaped by regulation and economics. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets that already meet operational performance standards.",
  archetypeCard1Description: "For coal, resilience is locked in at design: site selection (water access, flood zones), boiler and pollution control specs, ash handling, and balance-of-plant. With a shrinking pipeline globally, design decisions now must factor in shortened expected operational life and end-of-life liabilities. Window closes at financial investment decision.",
  archetypeCard2Description: "Younger coal assets are still within their first operational cycle. Resilience focus shifts toward climate-adapted cooling, water resource risk, and ensuring operational reliability through periods of grid stress. Climate-stress modelling and water-use scenario planning are increasingly material.",
  archetypeCard3Description: "Older coal assets face an explicit retirement-or-extend decision. Resilience upgrades — pollution controls, water-efficient cooling, flood defences — must be evaluated against shortened expected remaining life. In many jurisdictions, the economic case for retirement is now stronger than refurbishment.",
  archetypeCard4Description: "Coal assets meeting independent performance standards on emissions controls, water management, and operational efficiency have demonstrated baseline resilience. Continued operation depends on policy framework and operational excellence rather than incremental retrofit.",
  certName: "Operator Excellence Standards",
  certSub: "Performance-based verification",
  plantSize: { plants: [20, 35, 30, 15], capacity: [3, 18, 35, 44] },
  plantSizeCallout: "Coal is a mega-plant sector by capacity; large supercritical units dominate the modern fleet",
  plantSizeFootnote: "Modern coal plants are typically 600 MW–1.5 GW per unit. Mega plants (1+ GW) hold disproportionate capacity share.",
  plantSizeLegend: MW_PLANT_SIZE_LEGEND,
  regionCapacityFootnote: "APAC capacity dominates across all lifecycle stages. EMEA and Americas capacity is heavily ageing.",
};

// -----------------------------------------------------------------------------
// OIL & GAS PLANTS
// -----------------------------------------------------------------------------
export const ogPlantsConfig: SectorDeepDiveConfig = {
  sectorId: "og_plants",
  displayName: "Oil & Gas Plants",
  iconSvg: <OilGasIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "GW",
  capacityIsMW: true,
  refurbCycleSubLabel: "Major equipment overhaul",
  ageBucketFootnote: "O&G plants lifecycle thresholds: <30 yrs (new), >30 yrs (ageing). Upcoming = announced / pre-construction / construction.",
  regionalSplitFootnote: "Operating fleet is broadly distributed; APAC and Americas lead pipeline growth.",
  ageByRegionFootnote: "Older plants concentrated in EMEA and Americas reflect mature midstream and power infrastructure. APAC pipeline drives new build.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For oil and gas plants, the moment that matters and the right action depends on where each plant sits in its lifecycle. With long operational lives and complex process equipment, the refurbishment window is the natural moment to embed climate, safety, and operational resilience upgrades. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For oil & gas plants, resilience is locked in at design: site selection (flood, hurricane, seismic), process safety design, redundancy in critical systems, and climate-adapted specs for cooling and storage. Retrofits to large process plants are expensive and disruptive. Window closes at FID.",
  archetypeCard2Description: "Mid-life O&G assets are operating reliably but moving toward major turnaround windows. Resilience focus is on condition monitoring, climate-driven asset integrity reviews, and pre-positioning capex for the next major turnaround.",
  archetypeCard3Description: "Older O&G assets are at or past major refurbishment cycles. Bundle resilience upgrades — climate-adapted cooling, flood defences, modern safety systems — into planned turnarounds. The economics depend heavily on remaining operational life and product-demand outlook.",
  archetypeCard4Description: "O&G assets certified under industry standards (API, IOGP, ISO) for process safety, asset integrity, and environmental management have demonstrated baseline resilience. Continuous improvement and operational experience integration are the focus.",
  certName: "API / IOGP / ISO Standards",
  certSub: "Industry-standard verification",
  plantSize: { plants: [40, 35, 18, 7], capacity: [10, 30, 35, 25] },
  plantSizeCallout: "O&G plants span a wide size range; large complexes carry disproportionate capacity",
  plantSizeFootnote: "Modern large complexes can reach multiple GW thermal equivalent. Smaller producers and processors dominate plant count.",
  plantSizeLegend: MW_PLANT_SIZE_LEGEND,
  regionCapacityFootnote: "Capacity distribution roughly tracks plant count; mature regions hold older, larger complexes.",
};

// -----------------------------------------------------------------------------
// LNG EXPORT
// -----------------------------------------------------------------------------
export const lngExportConfig: SectorDeepDiveConfig = {
  sectorId: "lng_export",
  displayName: "LNG Export",
  iconSvg: <LngExportIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "mtpa",
  capacityIsMW: false,
  refurbCycleSubLabel: "Major liquefaction train overhaul",
  ageBucketFootnote: "LNG export lifecycle thresholds: <30 yrs (new), >30 yrs (ageing). Upcoming = proposed / pre-construction / construction.",
  regionalSplitFootnote: "Existing fleet concentrated in QAT, AUS, USA; pipeline strongly weighted to North America.",
  ageByRegionFootnote: "Pipeline dominates in Americas (US Gulf Coast expansion). APAC and EMEA hold most ageing operational capacity.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For LNG export terminals, the moment that matters and the right action depends on where each plant sits in its lifecycle. Massive capital projects with 30-40 year lives, situated in coastal hurricane and flood zones, demand decade-ahead resilience planning. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For LNG export, resilience is locked in at design: site selection (coastal flood, hurricane, seismic), liquefaction train technology choice, storage tank engineering, marine jetty design. Site-specific retrofits are extraordinarily expensive. Window closes at FID — embedding climate scenarios is a multi-decade lock-in.",
  archetypeCard2Description: "Mid-life LNG export terminals are reliable but coastal exposure makes climate-adapted operations critical. Storm-prep protocols, water and power redundancy, and asset integrity monitoring must be continuously refined.",
  archetypeCard3Description: "Older LNG export trains face decisions on debottlenecking, modernization, or replacement. Bundle resilience upgrades — sea-level adaptation, storm defences, cooling water resilience — into planned major turnarounds.",
  archetypeCard4Description: "LNG export terminals certified under industry standards (SIGTTO, OCIMF) for marine and process safety and major-hazard standards have demonstrated baseline resilience. Continued integrity verification is the focus.",
  certName: "SIGTTO / OCIMF Standards",
  certSub: "Industry-standard verification",
  plantSize: { plants: [15, 30, 30, 25], capacity: [3, 15, 32, 50] },
  plantSizeCallout: "LNG export skews to mega-train projects; the largest 25% hold half of capacity",
  plantSizeFootnote: "Modern LNG export trains are typically 5–8 mtpa each; multi-train sites push project capacity well above 20 mtpa.",
  plantSizeLegend: LNG_SIZE_LEGEND,
  regionCapacityFootnote: "Americas pipeline (US Gulf Coast) reshapes the regional capacity mix. Ageing capacity is concentrated in QAT, AUS.",
};

// -----------------------------------------------------------------------------
// LNG IMPORT
// -----------------------------------------------------------------------------
export const lngImportConfig: SectorDeepDiveConfig = {
  sectorId: "lng_import",
  displayName: "LNG Import",
  iconSvg: <LngImportIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "mtpa",
  capacityIsMW: false,
  refurbCycleSubLabel: "Regasification / terminal overhaul",
  ageBucketFootnote: "LNG import lifecycle thresholds: <30 yrs (new), >30 yrs (ageing). Upcoming = proposed / pre-construction / construction.",
  regionalSplitFootnote: "Existing fleet concentrated in APAC (Japan, Korea, China) and EMEA; pipeline distributed across emerging-importer markets.",
  ageByRegionFootnote: "Operational capacity heavily concentrated in APAC and EMEA; pipeline reflects energy-security driven additions across multiple regions.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For LNG import terminals, the moment that matters and the right action depends on where each plant sits in its lifecycle. Coastal infrastructure with marine exposure, regas process safety, and grid-criticality combine to make decade-ahead resilience planning essential. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For LNG import, resilience is locked in at design: site selection (coastal flood, storm, seismic), terminal technology (onshore vs FSRU), tank engineering, jetty design. FSRUs offer faster deployment but different long-term resilience profiles. Window closes at FID.",
  archetypeCard2Description: "Mid-life LNG import terminals are operationally critical for gas-importing economies. Resilience focus is on climate-adapted operations, storm prep, cyber-physical security, and ensuring continuity for downstream gas networks.",
  archetypeCard3Description: "Older LNG import terminals (especially first-generation Japanese facilities) face strategic choices: refurbish, repurpose (e.g. to bunkering or H2-ready), or decommission. Bundle resilience and conversion considerations into major turnarounds.",
  archetypeCard4Description: "LNG import terminals certified under SIGTTO, OCIMF and national regulator standards have demonstrated baseline resilience. Focus on integrity verification and continuous improvement.",
  certName: "SIGTTO / OCIMF Standards",
  certSub: "Industry-standard verification",
  plantSize: { plants: [25, 35, 25, 15], capacity: [5, 25, 35, 35] },
  plantSizeCallout: "LNG import terminals span small (FSRU) to mega (multi-tank onshore); large terminals hold the most capacity",
  plantSizeFootnote: "FSRU-based imports have lowered the minimum viable scale. Onshore mega-terminals serve major demand centers.",
  plantSizeLegend: LNG_SIZE_LEGEND,
  regionCapacityFootnote: "APAC dominates operating capacity; pipeline brings new importer regions online and replaces ageing first-generation terminals.",
};

// -----------------------------------------------------------------------------
// STEEL
// -----------------------------------------------------------------------------
export const steelConfig: SectorDeepDiveConfig = {
  sectorId: "steel",
  displayName: "Steel",
  iconSvg: <SteelIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "Mt/yr",
  capacityIsMW: false,
  refurbCycleSubLabel: "Blast furnace reline / major modernization",
  ageBucketFootnote: "Steel lifecycle thresholds: <35 yrs (new), >35 yrs (ageing). Upcoming = announced / construction. Aligned to blast furnace reline cycle.",
  regionalSplitFootnote: "APAC dominates global steel — China alone accounts for over half of global capacity. EMEA and Americas hold smaller, older plant bases.",
  ageByRegionFootnote: "Ageing steel capacity is concentrated in EMEA and Americas; APAC's mix is younger but reaching first-reline windows for early-2000s plants.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For steel plants, the moment that matters and the right action depends on where each plant sits in its lifecycle. Major reline campaigns are the natural windows for embedding climate, decarbonization, and operational resilience — happening once every ~35 years. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For steel, resilience is locked in at design: site selection (water, raw materials, port access), process technology choice (BF-BOF vs DRI-EAF, H2-ready), coastal/flood resilience for waterfront sites, and grid resilience. Multi-decade lock-in makes this the moment for decarbonization-ready and climate-adapted choices.",
  archetypeCard2Description: "Younger steel plants are operational but face mounting decarbonization pressure ahead of the first reline. Resilience focus combines climate adaptation with strategic decisions on technology pathway: continue BF-BOF, retrofit for H2 use, or plan DRI conversion.",
  archetypeCard3Description: "Older steel plants are at or past first reline cycles. This is the major moment to act: bundle climate-adapted upgrades, energy-efficiency retrofits, and (where viable) decarbonization conversions (BF→DRI, scrap-EAF) into the reline business case. Multi-billion-dollar capex windows reopen only every 35 years.",
  archetypeCard4Description: "Steel plants certified under ResponsibleSteel standards and ISO management systems have demonstrated baseline operational and environmental resilience. Focus on continuous improvement and decarbonization roadmap progression.",
  certName: "ResponsibleSteel / ISO",
  certSub: "Standards-based verification",
  plantSize: { plants: [40, 35, 18, 7], capacity: [10, 30, 35, 25] },
  plantSizeCallout: "Steel plants span a wide range; mega integrated steelworks hold disproportionate capacity",
  plantSizeFootnote: "Modern integrated steelworks can exceed 10 Mt/yr; smaller EAF mills are typically <1 Mt/yr. Concentration is high in APAC.",
  plantSizeLegend: STEEL_SIZE_LEGEND,
  regionCapacityFootnote: "Capacity distribution closely tracks plant count, with APAC holding the bulk of new and operating capacity.",
};

// -----------------------------------------------------------------------------
// CEMENT
// -----------------------------------------------------------------------------
export const cementConfig: SectorDeepDiveConfig = {
  sectorId: "cement",
  displayName: "Cement",
  iconSvg: <CementIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "Mt/yr",
  capacityIsMW: false,
  refurbCycleSubLabel: "Kiln / mill major overhaul",
  ageBucketFootnote: "Cement lifecycle thresholds: <25 yrs (new), >25 yrs (ageing). Upcoming = announced / pre-construction / construction.",
  regionalSplitFootnote: "APAC dominates global cement — driven by China and India. EMEA and Americas hold a meaningful operating fleet.",
  ageByRegionCallout: "Ageing cement capacity is meaningful in every region; pipeline is concentrated in APAC and emerging markets",
  ageByRegionFootnote: "Older plants are distributed globally; modernization of legacy kilns is a major opportunity area.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For cement plants, the moment that matters and the right action depends on where each plant sits in its lifecycle. Kiln replacement cycles are the natural windows for embedding climate adaptation, decarbonization (alternative fuels, CCUS), and operational resilience. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For cement, resilience is locked in at design: site selection (limestone proximity, water, transport, flood), kiln technology choice (dry vs wet, alt-fuel ready, CCUS-ready), and grid/water resilience. New plants in high-growth markets carry decade-defining design decisions.",
  archetypeCard2Description: "Younger cement plants are operational but face accelerating decarbonization and resilience pressure. Resilience focus includes climate-adapted operations, alt-fuel substitution preparation, and modernizing for energy efficiency ahead of major kiln overhauls.",
  archetypeCard3Description: "Older cement plants are at or past kiln replacement cycles. Major overhauls are the moment to act: bundle resilience upgrades, alt-fuel switching, kiln efficiency improvements, and CCUS readiness into the modernization business case.",
  archetypeCard4Description: "Cement plants certified under GCCA Sustainability Charter or ISO management standards have demonstrated baseline operational and environmental resilience. Focus on continuous improvement and decarbonization roadmap progression.",
  certName: "GCCA Sustainability Charter",
  certSub: "Industry-standard verification",
  plantSize: { plants: [35, 40, 20, 5], capacity: [10, 35, 35, 20] },
  plantSizeCallout: "Cement plants typically range mid-scale; mega plants are concentrated in APAC",
  plantSizeFootnote: "Modern cement plants are typically 1–5 Mt/yr; mega plants (5+ Mt/yr) are concentrated in high-demand markets.",
  plantSizeLegend: CEMENT_SIZE_LEGEND,
  regionCapacityFootnote: "Note: cement capacity data not available in source workbook — chart shows plant count distribution only.",
};

// -----------------------------------------------------------------------------
// ETHYLENE
// -----------------------------------------------------------------------------
export const ethyleneConfig: SectorDeepDiveConfig = {
  sectorId: "ethylene",
  displayName: "Ethylene",
  iconSvg: <EthyleneIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "Kt/yr",
  capacityIsMW: false,
  refurbCycleSubLabel: "Cracker furnace & major equipment overhaul",
  ageBucketFootnote: "Ethylene lifecycle thresholds: <25 yrs (new), >25 yrs (ageing). Upcoming = announced / under construction.",
  regionalSplitFootnote: "APAC dominates ethylene capacity, followed by Americas (US Gulf Coast cluster) and EMEA.",
  ageByRegionFootnote: "Ageing capacity concentrated in Americas and EMEA reflects legacy chemical clusters; APAC pipeline reflects ongoing build-out.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For ethylene crackers, the moment that matters and the right action depends on where each plant sits in its lifecycle. Long-cycle process plants located in coastal/industrial clusters demand decade-ahead resilience planning for storm, flood, and supply-chain risks. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For ethylene, resilience is locked in at design: site selection (feedstock proximity, coastal flood/storm exposure, integration), feedstock flexibility, cracker furnace technology, and balance-of-plant for climate extremes. Late-cycle integration to electrification / H2 firing is critical for new builds.",
  archetypeCard2Description: "Mid-life ethylene assets are operating reliably but moving toward major turnaround windows. Resilience focus includes climate-adapted operations, energy-efficiency retrofits, and pre-positioning for the next turnaround's deeper modernization.",
  archetypeCard3Description: "Older ethylene crackers are at or past major refurbishment cycles. Bundle resilience upgrades — climate-adapted operations, energy efficiency, lower-carbon feedstock / firing changes — into planned turnarounds. The economics depend on remaining operational life and emerging carbon-pricing regimes.",
  archetypeCard4Description: "Ethylene plants certified under Responsible Care, ISO process safety standards, and operator excellence frameworks have demonstrated baseline resilience. Focus on continuous improvement and lower-carbon transition roadmap.",
  certName: "Responsible Care / ISO",
  certSub: "Industry-standard verification",
  plantSize: { plants: [30, 35, 25, 10], capacity: [8, 28, 38, 26] },
  plantSizeCallout: "Ethylene plants span a wide range; mega crackers (1,500+ Kt/yr) hold disproportionate capacity",
  plantSizeFootnote: "Modern crackers can exceed 1,500 Kt/yr per train. Mega crackers cluster in feedstock-advantaged regions (Middle East, US Gulf Coast).",
  plantSizeLegend: ETHYLENE_SIZE_LEGEND,
  regionCapacityFootnote: "Capacity tracks plant count with APAC leading and Americas/EMEA holding meaningful legacy clusters.",
};

// -----------------------------------------------------------------------------
// DATA CENTERS
// -----------------------------------------------------------------------------
export const dataCentersConfig: SectorDeepDiveConfig = {
  sectorId: "data_centers",
  displayName: "Data Centers",
  iconSvg: <DataCentersIcon size={44} color="#CC0000" />,
  capacityUnitDisplay: "MW",
  capacityIsMW: false,           // capacity is in kW in JSON — divide by 1000 to display MW
  refurbCycleSubLabel: "Cooling / power equipment refresh",
  ageBucketFootnote: "Data center lifecycle thresholds: <12 yrs (new), >12 yrs (ageing). Upcoming = announced / future.",
  regionalSplitFootnote: "Americas (especially Northern Virginia, Dallas, Phoenix) leads global data center capacity. EMEA (London, Frankfurt, Amsterdam) and APAC clusters follow.",
  ageByRegionCallout: "Hyperscale pipeline reshapes every region; existing fleet is broadly modern across regions",
  ageByRegionFootnote: "The data center fleet is overwhelmingly young given short lifecycle and rapid hyperscale build-out across all regions.",
  intro: "Building physical resilience is fundamentally a question of when, not just whether. For data centers, the moment that matters and the right action depends on where each facility sits in its lifecycle. Short refresh cycles (~12 yrs) mean the fleet refreshes faster than other sectors — every major refresh is an opportunity to embed climate, cooling, and power resilience upgrades. Each lifecycle position calls for a distinct strategic response, with a parallel pathway for assets where resilience has already been embedded and independently verified.",
  archetypeCard1Description: "For data centers, resilience is locked in at design: site selection (flood, fire, seismic, grid quality, water availability), cooling architecture, power redundancy (Tier III/IV), and climate-adapted thermal design. Hyperscale builds carry decade-defining technology and location choices.",
  archetypeCard2Description: "Younger data centers are operationally critical but moving toward first refresh windows. Resilience focus includes climate-adapted cooling reviews, grid-resilience upgrades, and pre-positioning for AI-driven thermal density increases.",
  archetypeCard3Description: "Older data centers are at or past first refresh cycles. Bundle resilience upgrades — cooling architecture, power topology, hot/cold aisle redesign, AI workload readiness — into the next major refresh. Many older facilities face retire-or-modernize strategic choices.",
  archetypeCard4Description: "Data centers certified under Uptime Institute Tier standards or equivalent frameworks (ISO 22301, etc.) have demonstrated baseline resilience across power, cooling, and operations. Focus on maintaining certification and continuous improvement.",
  certName: "Uptime Institute Tier Certification",
  certSub: "Independent third-party verification",
  plantSize: { plants: [45, 30, 18, 7], capacity: [8, 22, 35, 35] },
  plantSizeCallout: "Hyperscale facilities (100+ MW) are a small share of count but carry 35% of capacity",
  plantSizeFootnote: "The data center sector is bifurcating between small edge/colo and large hyperscale builds. Hyperscale capacity is growing fastest.",
  plantSizeLegend: DC_SIZE_LEGEND,
  regionCapacityFootnote: "Americas leads operating and pipeline capacity; APAC and EMEA growing rapidly.",
};

// -----------------------------------------------------------------------------
// Registry — used by DeepDivePanel to look up a config by sector display name
// -----------------------------------------------------------------------------
export const SECTOR_CONFIGS: Record<string, SectorDeepDiveConfig> = {
  "Solar":            solarConfig,
  "Hydropower":       hydropowerConfig,
  "Wind — Onshore":   windOnshoreConfig,
  "Wind — Offshore":  windOffshoreConfig,
  "Nuclear":          nuclearConfig,
  "Coal":             coalConfig,
  "Oil & Gas Plants": ogPlantsConfig,
  "LNG Export":       lngExportConfig,
  "LNG Import":       lngImportConfig,
  "Steel":            steelConfig,
  "Cement":           cementConfig,
  "Ethylene":         ethyleneConfig,
  "Data Centers":     dataCentersConfig,
};
