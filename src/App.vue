<template>
  <div id="app">
    <header class="app-header">
      <div class="header-inner">
        <h1>CFR Historic Delays</h1>
        <p class="app-subtitle">Daily {{ activeTab }} delay totals by station</p>
        <div class="tab-bar">
          <button :class="['tab', { active: activeTab === 'arrivals' }]" @click="switchTab('arrivals')">Arrivals</button>
          <button :class="['tab', { active: activeTab === 'departures' }]" @click="switchTab('departures')">Departures</button>
        </div>
      </div>
    </header>

    <main class="app-main">
      <section class="controls">
        <StationSelector v-model="station" :stations="stations" />
        <MonthRangePicker
          v-model:from="from"
          v-model:to="to"
        />
        <button class="btn-primary" :disabled="!station || dataLoading" @click="fetchData">
          {{ dataLoading ? 'Loading…' : 'Load' }}
        </button>
      </section>

      <p v-if="dataError" class="error-banner">{{ dataError }}</p>

      <template v-if="rows.length">
        <StatsPanel :rows="rows" />
        <DelayChart :rows="rows" :station="station" />
      </template>

      <div v-else-if="!dataLoading && station && didLoad" class="empty-state">
        No data found for <strong>{{ station }}</strong> in the selected range.
      </div>

      <div v-else-if="!station" class="empty-state">
        Enter a station name and date range, then click <strong>Load</strong>.
      </div>
    </main>
  </div>
</template>

<script setup>
import { ref, onMounted } from 'vue'
import StationSelector from './components/StationSelector.vue'
import MonthRangePicker from './components/MonthRangePicker.vue'
import StatsPanel from './components/StatsPanel.vue'
import DelayChart from './components/DelayChart.vue'
import { useDelayData } from './composables/useDelayData.js'
import { useStations } from './composables/useStations.js'

const now = new Date()
const currentYear = now.getFullYear()
const currentMonth = now.getMonth() + 1

const from = ref({ year: currentYear, month: 1 })
const to = ref({ year: currentYear, month: currentMonth })
const station = ref('')
const didLoad = ref(false)

const activeTab = ref('arrivals')

const { rows, loading: dataLoading, error: dataError, load: loadData } = useDelayData()
const { stations, load: loadStations } = useStations()
onMounted(loadStations)

function switchTab(tab) {
  if (activeTab.value === tab) return
  activeTab.value = tab
  station.value = ''
  rows.value = []
  didLoad.value = false
}

async function fetchData() {
  didLoad.value = true
  await loadData(activeTab.value, station.value, from.value.year, from.value.month, to.value.year, to.value.month)
}
</script>

<style>
*, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }

:root {
  --bg: #f4f6f9;
  --surface: #ffffff;
  --primary: #2563eb;
  --primary-hover: #1d4ed8;
  --text: #111827;
  --muted: #6b7280;
  --border: #e5e7eb;
  --radius: 8px;
  --shadow: 0 1px 3px rgba(0,0,0,.08), 0 1px 2px rgba(0,0,0,.04);
}

body {
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
  background: var(--bg);
  color: var(--text);
  line-height: 1.5;
}

/* Header */
.app-header {
  background: var(--primary);
  color: #fff;
  padding: 24px 0;
}
.header-inner {
  max-width: 1100px;
  margin: 0 auto;
  padding: 0 24px;
}
.app-header h1 { font-size: 1.5rem; font-weight: 700; }
.app-subtitle { font-size: .875rem; opacity: .8; margin-top: 2px; }
.tab-bar { display: flex; gap: 4px; margin-top: 16px; }
.tab {
  padding: 6px 18px;
  border-radius: var(--radius);
  border: 1px solid rgba(255,255,255,.4);
  background: transparent;
  color: rgba(255,255,255,.75);
  font-size: .875rem;
  font-weight: 500;
  cursor: pointer;
  transition: background .15s, color .15s, border-color .15s;
}
.tab:hover { background: rgba(255,255,255,.15); color: #fff; border-color: rgba(255,255,255,.6); }
.tab.active { background: #fff; color: var(--primary); border-color: #fff; font-weight: 600; }

/* Main */
.app-main {
  max-width: 1100px;
  margin: 32px auto;
  padding: 0 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* Controls */
.controls {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  display: flex;
  align-items: flex-end;
  gap: 20px;
  flex-wrap: wrap;
  box-shadow: var(--shadow);
}

/* Form fields */
.field-label {
  display: block;
  font-size: .75rem;
  font-weight: 600;
  text-transform: uppercase;
  letter-spacing: .05em;
  color: var(--muted);
  margin-bottom: 6px;
}
.text-input, .select-input {
  height: 38px;
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 0 10px;
  font-size: .875rem;
  color: var(--text);
  background: var(--surface);
  outline: none;
  transition: border-color .15s;
}
.text-input:focus, .select-input:focus { border-color: var(--primary); }
.text-input { width: 200px; }

/* Station selector */
.station-selector { position: relative; }
.field-error { font-size: .75rem; color: #dc2626; margin-top: 4px; }
.dropdown {
  position: absolute;
  top: calc(100% + 4px);
  left: 0;
  z-index: 100;
  width: 100%;
  min-width: 220px;
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  max-height: 240px;
  overflow-y: auto;
  list-style: none;
  padding: 4px 0;
}
.dropdown-item {
  padding: 8px 12px;
  font-size: .875rem;
  cursor: pointer;
  color: var(--text);
}
.dropdown-item:hover,
.dropdown-item.active { background: #eff6ff; color: var(--primary); }

/* Month range */
.range-picker { display: flex; gap: 16px; flex-wrap: wrap; }
.range-field { display: flex; flex-direction: column; }
.month-selects { display: flex; gap: 6px; }
.select-input { padding: 0 8px; }

/* Button */
.btn-primary {
  height: 38px;
  padding: 0 20px;
  background: var(--primary);
  color: #fff;
  border: none;
  border-radius: var(--radius);
  font-size: .875rem;
  font-weight: 600;
  cursor: pointer;
  transition: background .15s;
  white-space: nowrap;
  align-self: flex-end;
}
.btn-primary:hover:not(:disabled) { background: var(--primary-hover); }
.btn-primary:disabled { opacity: .5; cursor: not-allowed; }

/* Stats */
.stats-panel {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
  gap: 16px;
}
.stat-card {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 16px 20px;
  box-shadow: var(--shadow);
  display: flex;
  flex-direction: column;
  gap: 4px;
}
.stat-label { font-size: .75rem; font-weight: 600; text-transform: uppercase; letter-spacing: .05em; color: var(--muted); }
.stat-value { font-size: 1.5rem; font-weight: 700; color: var(--text); line-height: 1.2; }
.stat-unit { font-size: .875rem; font-weight: 400; color: var(--muted); }
.stat-sub { font-size: .75rem; color: var(--muted); }

/* Chart */
.chart-wrap {
  background: var(--surface);
  border: 1px solid var(--border);
  border-radius: var(--radius);
  padding: 20px;
  box-shadow: var(--shadow);
  height: 360px;
}

/* States */
.error-banner {
  background: #fef2f2;
  border: 1px solid #fecaca;
  color: #dc2626;
  padding: 12px 16px;
  border-radius: var(--radius);
  font-size: .875rem;
}
.empty-state {
  text-align: center;
  padding: 60px 20px;
  color: var(--muted);
  font-size: .9rem;
}
.empty-state strong { color: var(--text); }
</style>
