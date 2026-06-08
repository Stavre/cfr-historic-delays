<template>
  <div class="chart-wrap">
    <canvas ref="canvas" />
  </div>
</template>

<script setup>
import { ref, watch, onMounted, onBeforeUnmount } from 'vue'
import { Chart, LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler } from 'chart.js'

Chart.register(LineController, LineElement, PointElement, LinearScale, CategoryScale, Tooltip, Filler)

const props = defineProps({
  rows: { type: Array, default: () => [] },
  station: { type: String, default: '' },
})

const canvas = ref(null)
let chart = null

function formatLabel(iso) {
  if (!iso) return ''
  const [, m, d] = iso.split('-')
  return `${d}.${m}`
}

function buildChart() {
  if (!canvas.value) return
  if (chart) { chart.destroy(); chart = null }

  const labels = props.rows.map(r => formatLabel(r.date))
  const data = props.rows.map(r => r.delay)

  chart = new Chart(canvas.value, {
    type: 'line',
    data: {
      labels,
      datasets: [{
        label: `Delay (min) — ${props.station}`,
        data,
        borderColor: '#2563eb',
        backgroundColor: 'rgba(37,99,235,0.08)',
        borderWidth: 2,
        pointRadius: data.length > 60 ? 0 : 3,
        pointHoverRadius: 5,
        tension: 0.3,
        fill: true,
      }],
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      interaction: { mode: 'index', intersect: false },
      plugins: {
        tooltip: {
          callbacks: {
            title: items => {
              const idx = items[0].dataIndex
              const iso = props.rows[idx]?.date || ''
              const [y, m, d] = iso.split('-')
              return `${d}.${m}.${y}`
            },
            label: item => ` ${item.raw.toLocaleString('ro-RO')} min`,
          },
        },
        legend: { display: false },
      },
      scales: {
        x: {
          ticks: { maxTicksLimit: 12, color: '#6b7280', font: { size: 11 } },
          grid: { color: '#f0f0f0' },
        },
        y: {
          beginAtZero: true,
          ticks: { color: '#6b7280', font: { size: 11 } },
          grid: { color: '#f0f0f0' },
          title: { display: true, text: 'Total delay (min)', color: '#9ca3af', font: { size: 11 } },
        },
      },
    },
  })
}

onMounted(buildChart)
watch(() => props.rows, buildChart)
onBeforeUnmount(() => { if (chart) chart.destroy() })
</script>
