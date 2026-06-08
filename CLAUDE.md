# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Commands

```bash
npm run serve   # dev server (hot-reload) — starts on :8081 (set in vue.config.js)
npm run build   # production build → dist/
npm run lint    # ESLint check
```

There are no tests. There is no test runner configured.

ESLint config lives in `package.json` under `"eslintConfig"`. The `globals` block there declares `defineProps`, `defineEmits`, `defineExpose`, `withDefaults` as readonly — required because Vue CLI's ESLint preset doesn't recognize `<script setup>` compiler macros automatically. Do not remove it.

## Data source

All data comes from the companion repo **`Stavre/cfr-data`** on GitHub. No backend exists — the app is purely client-side.

**CSV files** are fetched directly from raw.githubusercontent.com:
```
https://raw.githubusercontent.com/Stavre/cfr-data/refs/heads/master/
  aggregated/{year}/{MM}/station/arrivals/{A-Z}/{StationName}/delay.csv
```

One file per station per month. Each row is one scrape of that station's cumulative delay for a given day:

| Field | Format | Notes |
|---|---|---|
| `currentTimestamp` | `"DD.MM.YYYY HH:MM"` (quoted) | When the scrape ran |
| `cfr_date` | `DD.MM.YYYY` | The calendar date being described |
| `station` | string | Station name, matches folder name |
| `totalDelayMinutes` | integer | Cumulative arrival delay in minutes for that day |

Because a day can have multiple scrape rows, `useDelayData` deduplicates by `cfr_date`, keeping the row with the latest `currentTimestamp`. This gives the most complete end-of-day total.

**Station discovery** uses the GitHub Contents API (unauthenticated, 60 req/hour limit):
```
GET /repos/Stavre/cfr-data/contents/aggregated/{year}/{MM}/station/arrivals
  → array of single-letter directories (A, B, C…)

GET /repos/Stavre/cfr-data/contents/aggregated/{year}/{MM}/station/arrivals/{letter}
  → array of station name directories
```
This fires concurrently (one request per letter), so loading ~26 letters = ~27 total API calls on startup.

## Architecture

```
App.vue                          ← sole page; owns all state
  ├─ useStations()               ← station list from GitHub Contents API
  ├─ useDelayData()              ← CSV rows for selected station + date range
  │
  ├─ StationSelector.vue         ← controlled combobox (v-model)
  ├─ MonthRangePicker.vue        ← from/to { year, month } objects (v-model:from / v-model:to)
  ├─ StatsPanel.vue              ← computed totals; purely presentational
  └─ DelayChart.vue              ← Chart.js line chart; manages its own chart instance lifecycle
```

**Data flow:** `App.vue` calls `loadStations(year, month)` on mount to populate the dropdown. When the user clicks Load, it calls `loadData(station, fromYear, fromMonth, toYear, toMonth)`, which fetches one CSV per month in parallel, merges and deduplicates rows, then sets `rows`. `StatsPanel` and `DelayChart` both receive `rows` as a prop and are purely display.

**Date handling:** All dates are converted to ISO `YYYY-MM-DD` strings internally (`normalizeDate` in `src/utils/csv.js`). String comparison is used for sorting — this is intentional and correct as long as the format stays zero-padded. Do not introduce `Date` objects for comparison.

**Chart.js** is imported tree-shaken: only `LineController`, `LineElement`, `PointElement`, `LinearScale`, `CategoryScale`, `Tooltip`, and `Filler` are registered. Adding a new chart type requires registering its components explicitly in `DelayChart.vue`. The chart instance is stored in a plain `let chart` variable (not a ref) to avoid Vue reactivity wrapping a non-plain object.

## Styling

All CSS lives in `App.vue`'s `<style>` block (global, no `scoped`). Components rely on these global classes — `field-label`, `text-input`, `select-input`, `dropdown`, `chart-wrap`, `stat-card`, etc. — rather than defining their own. Design tokens are CSS custom properties on `:root` in `App.vue`. When adding new components, use the existing tokens (`--primary`, `--border`, `--radius`, `--surface`, `--muted`) and add new CSS to `App.vue` rather than scoped blocks.

## Key constraints

- **No auth token** is configured for the GitHub API. Unauthenticated rate limit is 60 req/hour per IP. Station discovery (~27 calls) happens once on mount; avoid designs that re-fetch the station list repeatedly.
- The station index is loaded for the **current month** on startup. If data for newer months doesn't exist yet in the repo, the API will 404 and `stationsError` will be set.
- 404 responses on individual monthly CSVs are silently skipped (`fetchMonth` returns `[]` on 404). Any other non-OK status throws and surfaces in `dataError`.
- The year range in `MonthRangePicker` is hardcoded to a 4-year window ending at the current year (`currentYear - 3` to `currentYear`). Update the `years` array there if older data becomes relevant.
