# Sector data — single source of truth

All sector numbers (plant counts, capacities, regional splits, age buckets)
live in **one JSON file per sector** under `data/sectors/`. Every chart in
the app reads from these files via `lib/sectors.ts`. **No chart component
ever hardcodes a percentage or a plant count.**

## File layout

```
data/sectors/
  solar.json           ← one file per sector
  hydropower.json
  …

lib/
  sectors.ts           ← imports JSONs, exposes typed helpers
  data.ts              ← legacy shim, re-exports ALL_SECTORS from sectors.ts

scripts/
  excel_to_json.py     ← converter: Excel workbook → canonical JSON
```

## Schema

```jsonc
{
  "id": "solar",
  "name": "Solar",
  "metricLabels": { "plants": "plants", "capacity": "MW" },
  "lifecycle": {
    "buckets": [
      { "id": "upcoming", "label": "Upcoming",         "color": "#CC0000" },
      { "id": "new",      "label": "New (<10 yrs)",    "color": "#2E2E38", "threshold": "<10 yrs" },
      { "id": "ageing",   "label": "Ageing (>10 yrs)", "color": "#6B7280", "threshold": ">10 yrs" }
    ],
    "thresholdYears": 10,
    "refurbCycleYears": 10,
    "usefulLifeYears": 25
  },
  "regions": {
    "APAC":     { "plants": { "upcoming": N, "new": N, "ageing": N },
                  "capacity": { "upcoming": N, "new": N, "ageing": N } },
    "EMEA":     { … },
    "Americas": { … }
  },
  "totals":   { "plants": N, "capacity": N },
  "deepDive": { "averageAge": N },
  "_audit":   { … reconciliation check against Excel Summary tab … }
}
```

The `_audit` block is informational — it records the reconciliation against
the Excel's `Total Included` row at conversion time. Production code never
reads it. Use it to verify a regenerated JSON is correct.

## How to update a sector

```bash
# 1. The data analyst updates Sector_Workbook.xlsx and commits it.
# 2. Re-run the converter:
python scripts/excel_to_json.py path/to/Sector_Workbook.xlsx data/sectors/<id>.json

# 3. Eyeball the printed audit line ("plants=N capacity=N MW  audit: PASS").
#    PASS = JSON now matches Excel exactly. Commit, redeploy.
```

That's the entire update flow. No code edits.

## How to add a new sector

1. Confirm the sector's **refurb cycle** and **useful life** are decided.
2. Add a `SECTOR_CONFIG` entry in `scripts/excel_to_json.py` (7 lines).
3. Run the converter to produce `data/sectors/<id>.json`.
4. In `lib/sectors.ts`:
   - Add the import:  `import xJson from "@/data/sectors/<id>.json";`
   - Add to `SECTOR_DATA`: `<id>: xJson as SectorData,`
   - Add to `LIVE_SECTOR_IDS`.
5. Remove the matching `DisabledSector` entry from `lib/data.ts` (if it
   was a Q3/Q4 placeholder).

Charts pick up the new sector automatically because they iterate
`ALL_SECTORS`.

## What's IN the JSON vs what's NOT

**In JSON, derived automatically:**
- Total plants, total capacity
- Region × bucket cross-tab (plants and capacity)
- Average age
- Refurb cycle / useful life
- Lifecycle bucket definitions and colors

**NOT in JSON yet (still hardcoded in deep-dive components):**
- Plant size distribution buckets (Small/Mid/Large/Mega) — different bucketing
- Regional average plant size (e.g. APAC 56 MW vs Americas 35 MW)
- Year-by-year refurbishment pipeline
- Narrative callouts and footnote copy
- Archetype card descriptions

When more of the above need to live in JSON, extend the schema and update
the converter to read those Summary sub-sections. Don't add per-component
hardcoding.

## Common pitfalls

**Q: I edited a percentage in `SolarDeepDive.tsx` and it didn't change.**
A: Percentages in lifecycle and region charts are now computed from
`lib/sectors.ts` at render time. To change them, change the source data
(JSON), not the component.

**Q: Macro chart shows 20% / 62% / 18% but deep-dive shows 21% / 62% / 18%.**
A: Both should compute from the same JSON. If they diverge, one of them is
still hardcoded — find the literal and route it through `toPercents()`.

**Q: My Excel says 93,771 plants but JSON says 93,770.**
A: The converter excludes operating rows with blank `Start Year` (matches
Excel's own "Blank Year" handling). This is correct — those rows don't
have an age and can't be bucketed.

**Q: A new sector's Excel uses different column names than the others.**
A: Update `find_country_region_cols()` / `find_col()` in the converter to
accept the new names. Once the converter handles it, the JSON is identical
in shape.
