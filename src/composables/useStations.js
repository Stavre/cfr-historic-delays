import { ref } from 'vue'
import { stationsUrl } from '../utils/github.js'
import { parseCsv } from '../utils/csv.js'
import { cachedFetch } from '../utils/fetchCache.js'

export function useStations() {
  const stations = ref([])
  const loading = ref(false)
  const error = ref(null)

  async function load() {
    if (stations.value.length) return
    loading.value = true
    error.value = null
    try {
      const text = await cachedFetch(stationsUrl())
      if (text === null) throw new Error('Station list not found')
      stations.value = parseCsv(text).map(r => r.name).filter(Boolean)
    } catch (e) {
      error.value = e.message
    } finally {
      loading.value = false
    }
  }

  return { stations, loading, error, load }
}
