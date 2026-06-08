import { ref } from 'vue'
import { csvUrl } from '../utils/github.js'
import { parseCsv, normalizeDate, parseTimestamp } from '../utils/csv.js'
import { cachedFetch } from '../utils/fetchCache.js'

export function useDelayData() {
  const rows = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function load(type, station, fromYear, fromMonth, toYear, toMonth) {
    if (!station) return
    loading.value = true
    error.value = null
    rows.value = []

    const months = []
    let y = fromYear, m = fromMonth
    while (y < toYear || (y === toYear && m <= toMonth)) {
      months.push({ year: y, month: m })
      m++
      if (m > 12) { m = 1; y++ }
    }

    try {
      const chunks = await Promise.all(months.map(({ year, month }) =>
        fetchMonth(type, year, month, station)
      ))

      // Flatten, deduplicate by cfr_date (keep the row with latest currentTimestamp)
      const byDate = new Map()
      for (const row of chunks.flat()) {
        const existing = byDate.get(row.date)
        if (!existing || row.ts > existing.ts) {
          byDate.set(row.date, row)
        }
      }

      rows.value = [...byDate.values()].sort((a, b) => a.date.localeCompare(b.date))
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  return { rows, loading, error, load }
}

async function fetchMonth(type, year, month, station) {
  const url = csvUrl(year, month, type, station)
  const text = await cachedFetch(url)
  if (text === null) return []
  const raw = parseCsv(text)
  return raw.map(r => ({
    date: normalizeDate(r.cfr_date),
    delay: parseInt(r.totalDelayMinutes, 10) || 0,
    ts: parseTimestamp(r.currentTimestamp),
  }))
}
