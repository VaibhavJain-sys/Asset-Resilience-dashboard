"""
excel_to_json.py
Convert a sector workbook (Solar, Hydropower, Steel, Ethylene, ...) into the
canonical JSON the dashboard consumes.

Usage:
    python excel_to_json.py <Excel file> <output JSON path>

The script:
  1. Reads Raw Data to build a country->continent map (handles 'Region' vs 'Region 1' drift).
  2. Walks Filtered Data, ONE PASS, bucketing every Include row into region x age-bucket.
       - Bucket = "upcoming" if Status is announced / pre-construction / construction / under construction.
       - Else bucket = "new"    if Age < refurbCycleYears.
       - Else bucket = "ageing".
       - Operating rows with blank Age are excluded (matches Excel's own "Blank Year" handling).
  3. Reads Summary to pick up headline KPIs (total plants, total capacity, average age).
  4. Validates: sum(region x bucket x plants) must match Excel's Total Included.
                sum(region x bucket x capacity) must match Excel's Total capacity within rounding.
  5. Writes JSON.

The sector-specific knobs (id, display name, refurb cycle, capacity unit) come from a
per-sector SECTOR_CONFIG block below. To add a new sector, add an entry there.
"""

import sys
import json
from openpyxl import load_workbook

# -----------------------------------------------------------------------------
# Per-sector configuration. Add a new entry when onboarding a new workbook.
# `workbook_match` is matched as a case-insensitive substring against the filename.
# -----------------------------------------------------------------------------
SECTOR_CONFIG = {
    # Renewables / power
    "solar": {
        "workbook_match": "solar",
        "id": "solar", "name": "Solar",
        "refurbCycleYears": 10, "usefulLifeYears": 25,
        "capacityUnitInExcel": "MW", "capacityUnitDisplay": "GW",
    },
    "hydropower": {
        "workbook_match": "hydropower",
        "id": "hydropower", "name": "Hydropower",
        "refurbCycleYears": 25, "usefulLifeYears": 50,
        "capacityUnitInExcel": "MW", "capacityUnitDisplay": "GW",
    },
    "wind_onshore": {
        "workbook_match": "wind_workbook (onshore)",
        "id": "wind_onshore", "name": "Wind — Onshore",
        "refurbCycleYears": 10, "usefulLifeYears": 25,
        "capacityUnitInExcel": "MW", "capacityUnitDisplay": "GW",
    },
    "wind_offshore": {
        "workbook_match": "wind_workbook (offshore)",
        "id": "wind_offshore", "name": "Wind — Offshore",
        "refurbCycleYears": 10, "usefulLifeYears": 25,
        "capacityUnitInExcel": "MW", "capacityUnitDisplay": "GW",
    },
    "nuclear": {
        "workbook_match": "nuclear",
        "id": "nuclear", "name": "Nuclear",
        "refurbCycleYears": 30, "usefulLifeYears": 50,
        "capacityUnitInExcel": "MW", "capacityUnitDisplay": "GW",
    },
    "coal": {
        "workbook_match": "coal",
        "id": "coal", "name": "Coal",
        "refurbCycleYears": 30, "usefulLifeYears": 50,  # screenshot showed 49, treating as 50
        "capacityUnitInExcel": "MW", "capacityUnitDisplay": "GW",
    },
    "og_plants": {
        "workbook_match": "o&g",
        "id": "og_plants", "name": "O&G Plants",
        "refurbCycleYears": 30, "usefulLifeYears": 50,
        "capacityUnitInExcel": "MW", "capacityUnitDisplay": "GW",
    },
    # Heavy industry
    "steel": {
        "workbook_match": "steel",
        "id": "steel", "name": "Steel",
        "refurbCycleYears": 35, "usefulLifeYears": 50,
        "capacityUnitInExcel": "ttpa", "capacityUnitDisplay": "Mt/yr",  # thousand tonnes per annum
    },
    "cement": {
        "workbook_match": "cement",
        "id": "cement", "name": "Cement",
        "refurbCycleYears": 25, "usefulLifeYears": 40,
        "capacityUnitInExcel": "Mt/yr", "capacityUnitDisplay": "Mt/yr",
    },
    "ethylene": {
        "workbook_match": "ethylene",
        "id": "ethylene", "name": "Ethylene",
        "refurbCycleYears": 25, "usefulLifeYears": 50,
        "capacityUnitInExcel": "Kt/yr", "capacityUnitDisplay": "Mt/yr",
    },
    # Energy infrastructure
    "lng_export": {
        "workbook_match": "lng_export",
        "id": "lng_export", "name": "LNG Export",
        "refurbCycleYears": 30, "usefulLifeYears": 40,
        "capacityUnitInExcel": "mtpa", "capacityUnitDisplay": "Mt/yr",
    },
    "lng_import": {
        "workbook_match": "lng_import",
        "id": "lng_import", "name": "LNG Import",
        "refurbCycleYears": 30, "usefulLifeYears": 40,
        "capacityUnitInExcel": "mtpa", "capacityUnitDisplay": "Mt/yr",
    },
    # Digital infrastructure
    "data_centers": {
        "workbook_match": "dc_",
        "id": "data_centers", "name": "Data Centers",
        "refurbCycleYears": 12, "usefulLifeYears": 20,
        "capacityUnitInExcel": "kW", "capacityUnitDisplay": "MW",
    },
}

# Continents found in the Excels -> dashboard regions.
# Different sectors use different region taxonomies (GEM continent vs IEA-style).
CONTINENT_TO_REGION = {
    # GEM standard
    "Asia":         "APAC",
    "Oceania":      "APAC",
    "Europe":       "EMEA",
    "Africa":       "EMEA",
    "Americas":     "Americas",
    # Steel uses IEA-style
    "Asia Pacific": "APAC",
    "Eurasia":      "EMEA",
    "Middle East":  "EMEA",
    "North America":"Americas",
    "Central America":"Americas",
    "South America":"Americas",
    "Latin America":"Americas",
    "Latin America & Caribbean":"Americas",
    "Central & South America":"Americas",
}

UPCOMING_STATUSES = {
    # GEM standard
    "announced", "pre-construction", "construction", "under construction",
    # LNG variants
    "proposed",
    # DC variants
    "future",
}

# -----------------------------------------------------------------------------
# Helpers
# -----------------------------------------------------------------------------
def safe_float(v, default=0.0):
    try:
        return float(v)
    except (TypeError, ValueError):
        return default


def pick_sheet(wb, contains):
    """Return the first sheet whose name (lowercased) contains the substring."""
    for s in wb.sheetnames:
        if contains in s.lower():
            return wb[s]
    raise RuntimeError(f"No sheet matching '{contains}' found. Sheets: {wb.sheetnames}")


def find_col(headers, *candidates):
    """Return index of first header matching any candidate (case-insensitive exact match)."""
    lower = [str(h).lower().strip() if h is not None else "" for h in headers]
    for c in candidates:
        cl = c.lower().strip()
        if cl in lower:
            return lower.index(cl)
    return None


def find_country_region_cols(raw_headers):
    """
    Find country and region columns in the Raw Data sheet.
    Handles variants: 'Country/Area', 'Country/Area 1', 'Country', 'country'.
    Region variants: 'Region', 'Region 1', 'region' (Ethylene).
    Rejects 'Subregion' variants and 'Region 2' (binational secondary).
    """
    country_col = region_col = None
    for i, h in enumerate(raw_headers):
        hs = str(h).lower().strip() if h is not None else ""
        if country_col is None and hs in ("country/area", "country/area 1", "country", "country 1"):
            country_col = i
        if (region_col is None
                and "region" in hs
                and "subregion" not in hs
                and "2" not in hs):
            region_col = i
    if country_col is None or region_col is None:
        raise RuntimeError(f"Could not locate Country and Region columns in raw header (first 40): {raw_headers[:40]}")
    return country_col, region_col


def build_country_region_map(raw_sheet, fallback_workbooks=None):
    """
    Walk Raw Data once and map country -> APAC/EMEA/Americas.
    Returns {} if the sheet has no usable Country/Region pair — the caller should
    rely on a Region column in Filtered Data or fallback workbooks.
    """
    headers = list(next(raw_sheet.iter_rows(min_row=1, max_row=1, values_only=True)))
    try:
        country_col, region_col = find_country_region_cols(headers)
    except RuntimeError:
        # No usable Country/Region pair (e.g. DC Raw lacks a Country column).
        # Try fallback workbooks if provided.
        if not fallback_workbooks:
            return {}
        mapping = {}
        for fb_path in fallback_workbooks:
            try:
                fb_wb = load_workbook(fb_path, read_only=True, data_only=True)
                fb_raw = pick_sheet(fb_wb, "raw")
                fb_hdr = list(next(fb_raw.iter_rows(min_row=1, max_row=1, values_only=True)))
                fb_c, fb_r = find_country_region_cols(fb_hdr)
                for row in fb_raw.iter_rows(min_row=2, values_only=True):
                    if fb_c >= len(row) or fb_r >= len(row): continue
                    country, continent = row[fb_c], row[fb_r]
                    if country and continent and country not in mapping:
                        r = CONTINENT_TO_REGION.get(str(continent).strip())
                        if r: mapping[country] = r
                fb_wb.close()
            except RuntimeError:
                continue
        return mapping

    mapping = {}
    for row in raw_sheet.iter_rows(min_row=2, values_only=True):
        if country_col >= len(row) or region_col >= len(row):
            continue
        country = row[country_col]
        continent = row[region_col]
        if not country or not continent:
            continue
        region = CONTINENT_TO_REGION.get(str(continent).strip())
        if region and country not in mapping:
            mapping[country] = region
    return mapping

    mapping = {}
    for row in raw_sheet.iter_rows(min_row=2, values_only=True):
        if country_col >= len(row) or region_col >= len(row):
            continue
        country = row[country_col]
        continent = row[region_col]
        if not country or not continent:
            continue
        region = CONTINENT_TO_REGION.get(str(continent).strip())
        if region and country not in mapping:
            mapping[country] = region
    return mapping


def aggregate_filtered(filtered_sheet, country_to_region, refurb_cycle_years):
    """
    Walk Filtered Data once. Return:
      regions = { 'APAC': { 'upcoming': {plants, capacity}, 'new': {...}, 'ageing': {...} }, ... }
      diagnostics = { 'excluded': int, 'orphan_country': set, 'blank_age_operating': int }
    """
    headers = list(next(filtered_sheet.iter_rows(min_row=1, max_row=1, values_only=True)))
    c_country  = find_col(headers, "Country/Area", "Country")
    c_cap      = find_col(headers,
                          "Capacity (MW)", "Capacity (Kt ethylene/year)", "Capacity",
                          "Capacity (kW)", "Capacity (mtpa)", "Capacity (Mt/yr)",
                          "Capacity (Kt/yr)", "Capacity (ttpa)")
    c_status   = find_col(headers, "Status")
    c_age      = find_col(headers, "Age", "Age (2026 - Start Year)", "Age (yrs)")
    c_mark     = find_col(headers, "Mark")
    # Filtered Data may have its own Region column (e.g. DC) — prefer it over country lookup
    c_region   = find_col(headers, "Region")
    has_capacity = c_cap is not None
    # Capacity is optional (e.g. Cement Filtered Data has no Capacity column).
    missing = [n for n, v in
               (("Country", c_country), ("Status", c_status),
                ("Age", c_age), ("Mark", c_mark))
               if v is None]
    if missing:
        raise RuntimeError(f"Filtered Data missing columns: {missing}. Headers: {headers}")

    regions = {r: {b: {"plants": 0, "capacity": 0.0} for b in ("upcoming", "new", "ageing")}
               for r in ("APAC", "EMEA", "Americas")}

    excluded = 0
    orphan_countries = set()
    blank_age_operating = 0

    for row in filtered_sheet.iter_rows(min_row=2, values_only=True):
        if c_mark >= len(row) or row[c_mark] != "Include":
            excluded += 1
            continue
        # Prefer Region column in Filtered Data if present, else look up by country
        if c_region is not None and c_region < len(row) and row[c_region]:
            cont = str(row[c_region]).strip()
            region = CONTINENT_TO_REGION.get(cont) or (cont if cont in ("APAC","EMEA","Americas") else None)
        else:
            country = row[c_country]
            region = country_to_region.get(country)
        if region is None:
            orphan_countries.add(row[c_country] if c_country < len(row) else "<unknown>")
            continue
        cap = safe_float(row[c_cap]) if has_capacity and c_cap < len(row) else 0.0
        status = str(row[c_status] or "").lower().strip()

        if status in UPCOMING_STATUSES:
            bucket = "upcoming"
        else:
            age_v = row[c_age]
            if age_v in (None, "", "N/A"):
                blank_age_operating += 1
                continue
            age = safe_float(age_v, default=-1)
            if age < 0:
                blank_age_operating += 1
                continue
            bucket = "new" if age < refurb_cycle_years else "ageing"

        regions[region][bucket]["plants"] += 1
        regions[region][bucket]["capacity"] += cap

    diagnostics = {
        "excluded_rows":             excluded,
        "orphan_countries":          sorted(orphan_countries),
        "blank_age_operating_rows":  blank_age_operating,
    }
    return regions, diagnostics


def read_summary_kpis(summary_sheet):
    """
    Pull headline values from the Summary sheet by scanning labels.
    Handles different column orderings across sectors:
      - Some sectors: [Category, # Plants, % of Total, Capacity]
      - Others:       [Category, # Plants, Capacity, % of Total]
    Picks numeric values from columns 1..3 intelligently.
    """
    def pick_count_and_capacity(row):
        # Look at row[1], row[2], row[3]: count is the integer-like one near 0..1M,
        # capacity is the larger number (or the one with non-integer/big values).
        vals = []
        for j in (1, 2, 3):
            if j < len(row) and row[j] is not None:
                v = safe_float(row[j])
                vals.append((j, v))
        if not vals: return None, None
        # Count column: typically int, < 100000 for any sector; capacity often > 1e5 (MW) or fractional
        count = capacity = None
        # Strategy: smallest value that's a clean int <= ~1M is the count
        for j, v in vals:
            if v > 0 and v == int(v) and v <= 1_000_000 and count is None:
                count = int(v); count_j = j
                break
        # Capacity: anything else with significant value (>= 1) that isn't the count column
        for j, v in vals:
            if v >= 1 and (count is None or j != count_j):
                # Skip if it looks like a percentage (0..1) or zero
                if v < 1.0001: continue
                capacity = v
                break
        return count, capacity

    out = {}
    rows = list(summary_sheet.iter_rows(values_only=True))
    for row in rows:
        if not row or not row[0]:
            continue
        label = str(row[0]).lower()
        if "operating (with start year)" in label:
            c, cap = pick_count_and_capacity(row)
            if c is not None: out["operating_plants"] = c
            if cap is not None: out["operating_capacity"] = cap
        elif "upcoming" in label and ("announced" in label or "proposed" in label or "future" in label):
            c, cap = pick_count_and_capacity(row)
            if c is not None: out["upcoming_plants"] = c
            if cap is not None: out["upcoming_capacity"] = cap
        elif "total (included)" in label:
            # Steel uniquely has both 'Total' (with excluded) and 'Total (Included)' — prefer the included one.
            c, cap = pick_count_and_capacity(row)
            if c is not None: out["total_plants"] = c
            if cap is not None: out["total_capacity"] = cap
        elif "total included" in label or label.strip() == "total":
            c, cap = pick_count_and_capacity(row)
            if c is not None and "total_plants" not in out: out["total_plants"] = c
            if cap is not None and "total_capacity" not in out: out["total_capacity"] = cap
        elif label.startswith("average age"):
            out["average_age"] = safe_float(row[1])
    return out


# -----------------------------------------------------------------------------
# Main
# -----------------------------------------------------------------------------
def convert(xlsx_path, json_out_path, fallback_workbooks=None):
    # Pick sector config by filename match
    lower = xlsx_path.lower()
    sector = next((cfg for cfg in SECTOR_CONFIG.values() if cfg["workbook_match"] in lower), None)
    if sector is None:
        raise RuntimeError(f"No SECTOR_CONFIG entry matches filename: {xlsx_path}")

    print(f"[{sector['name']}] reading {xlsx_path}")
    wb = load_workbook(xlsx_path, read_only=True, data_only=True)

    raw_sheet     = pick_sheet(wb, "raw")
    filt_sheet    = pick_sheet(wb, "filter")
    summary_sheet = pick_sheet(wb, "summary")

    country_map = build_country_region_map(raw_sheet, fallback_workbooks=fallback_workbooks)
    print(f"  country->region map: {len(country_map)} countries")

    regions, diag = aggregate_filtered(filt_sheet, country_map, sector["refurbCycleYears"])
    kpis = read_summary_kpis(summary_sheet)
    wb.close()

    # ---- validation ----
    computed_plants = sum(regions[r][b]["plants"] for r in regions for b in regions[r])
    computed_capacity = sum(regions[r][b]["capacity"] for r in regions for b in regions[r])
    expected_plants = kpis.get("total_plants")
    expected_capacity = kpis.get("total_capacity")

    print(f"  computed: plants={computed_plants}  capacity={computed_capacity:,.1f} {sector['capacityUnitInExcel']}")
    if expected_capacity:
        print(f"  excel:    plants={expected_plants}  capacity={expected_capacity:,.1f} {sector['capacityUnitInExcel']}")
    else:
        print(f"  excel:    plants={expected_plants}  capacity=(not in Filtered Data)")

    plant_diff = computed_plants - expected_plants if expected_plants else 0
    cap_diff_pct = 0
    if expected_capacity and computed_capacity:
        cap_diff_pct = (computed_capacity - expected_capacity) / expected_capacity * 100
    audit_status = "PASS"
    if abs(plant_diff) > 0:
        audit_status = f"PLANT MISMATCH ({plant_diff:+d})"
    if abs(cap_diff_pct) > 0.5:
        audit_status = f"{audit_status} | CAPACITY DRIFT {cap_diff_pct:+.2f}%"
    print(f"  audit: {audit_status}")

    # ---- build JSON ----
    threshold = sector["refurbCycleYears"]
    bucket_defs = [
        {"id": "upcoming", "label": "Upcoming",                       "color": "#CC0000"},
        {"id": "new",      "label": f"New (<{threshold} yrs)",        "color": "#2E2E38",
         "threshold": f"<{threshold} yrs"},
        {"id": "ageing",   "label": f"Ageing (>{threshold} yrs)",     "color": "#6B7280",
         "threshold": f">{threshold} yrs"},
    ]

    # Round capacity to integer MW (Excel stores fractional MW from solar SUMIFs)
    region_out = {
        r: {
            "plants":   {b: int(regions[r][b]["plants"])              for b in ("upcoming", "new", "ageing")},
            "capacity": {b: int(round(regions[r][b]["capacity"]))     for b in ("upcoming", "new", "ageing")},
        }
        for r in ("APAC", "EMEA", "Americas")
    }

    result = {
        "id":   sector["id"],
        "name": sector["name"],
        "metricLabels": {
            "plants":   "plants",
            "capacity": sector["capacityUnitInExcel"],
        },
        "lifecycle": {
            "buckets":          bucket_defs,
            "thresholdYears":   threshold,
            "refurbCycleYears": sector["refurbCycleYears"],
            "usefulLifeYears":  sector["usefulLifeYears"],
        },
        "regions": region_out,
        "totals": {
            "plants":   computed_plants,
            "capacity": int(round(computed_capacity)),
        },
        "deepDive": {
            "averageAge": round(kpis.get("average_age", 0), 1),
        },
        "_audit": {
            "computed_plants":      computed_plants,
            "excel_total_plants":   expected_plants,
            "plant_diff":           plant_diff,
            "computed_capacity":    int(round(computed_capacity)),
            "excel_total_capacity": int(round(expected_capacity)) if expected_capacity else None,
            "capacity_diff_pct":    round(cap_diff_pct, 4),
            "status":               audit_status,
            "diagnostics":          diag,
        },
    }

    with open(json_out_path, "w") as f:
        json.dump(result, f, indent=2)
    print(f"  wrote {json_out_path}\n")


if __name__ == "__main__":
    if len(sys.argv) == 3:
        # Single conversion
        convert(sys.argv[1], sys.argv[2])
    elif len(sys.argv) >= 4 and sys.argv[1] == "--batch":
        # Batch: python excel_to_json.py --batch <input_dir> <output_dir>
        import os, glob
        in_dir, out_dir = sys.argv[2], sys.argv[3]
        os.makedirs(out_dir, exist_ok=True)
        xlsx_files = sorted(glob.glob(os.path.join(in_dir, "*.xlsx")))
        # Workbooks that have Region in Raw — used as fallbacks for sectors that don't
        fallbacks = [f for f in xlsx_files if not any(
            tag in os.path.basename(f).lower() for tag in ("cement",)
        )]
        for xlsx in xlsx_files:
            lower = xlsx.lower()
            sector = next((cfg for cfg in SECTOR_CONFIG.values() if cfg["workbook_match"] in lower), None)
            if sector is None:
                print(f"[skip] {xlsx} — no SECTOR_CONFIG match")
                continue
            out_path = os.path.join(out_dir, f"{sector['id']}.json")
            try:
                convert(xlsx, out_path, fallback_workbooks=fallbacks)
            except Exception as e:
                print(f"[ERROR] {xlsx}: {e}")
    else:
        print("usage:")
        print("  python excel_to_json.py <xlsx> <out.json>")
        print("  python excel_to_json.py --batch <input_dir> <output_dir>")
        sys.exit(1)
