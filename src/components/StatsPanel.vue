<template>
  <div class="stats-panel">
    <div class="stat-card">
      <span class="stat-label">Total delay</span>
      <span class="stat-value">{{ fmt(total) }} <span class="stat-unit">min</span></span>
    </div>
    <div class="stat-card">
      <span class="stat-label">Daily average</span>
      <span class="stat-value">{{ fmt(avg) }} <span class="stat-unit">min</span></span>
    </div>
    <div class="stat-card">
      <span class="stat-label">Peak day</span>
      <span class="stat-value">{{ fmt(peak.delay) }} <span class="stat-unit">min</span></span>
      <span class="stat-sub">{{ peak.date }}</span>
    </div>
    <div class="stat-card">
      <span class="stat-label">Days tracked</span>
      <span class="stat-value">{{ rows.length }}</span>
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue'

const props = defineProps({
  rows: { type: Array, default: () => [] },
})

const total = computed(() => props.rows.reduce((s, r) => s + r.delay, 0))
const avg = computed(() => props.rows.length ? Math.round(total.value / props.rows.length) : 0)
const peak = computed(() => {
  if (!props.rows.length) return { delay: 0, date: '—' }
  const r = [...props.rows].sort((a, b) => b.delay - a.delay)[0]
  return { delay: r.delay, date: formatDate(r.date) }
})

function fmt(n) {
  return n.toLocaleString('ro-RO')
}

function formatDate(iso) {
  if (!iso) return '—'
  const [y, m, d] = iso.split('-')
  return `${d}.${m}.${y}`
}
</script>
