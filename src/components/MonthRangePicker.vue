<template>
  <div class="range-picker">
    <div class="range-field">
      <label class="field-label">From</label>
      <div class="month-selects">
        <select class="select-input" :value="from.month" @change="e => update('from', 'month', +e.target.value)">
          <option v-for="m in months" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
        <select class="select-input" :value="from.year" @change="e => update('from', 'year', +e.target.value)">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>
    <div class="range-field">
      <label class="field-label">To</label>
      <div class="month-selects">
        <select class="select-input" :value="to.month" @change="e => update('to', 'month', +e.target.value)">
          <option v-for="m in months" :key="m.value" :value="m.value">{{ m.label }}</option>
        </select>
        <select class="select-input" :value="to.year" @change="e => update('to', 'year', +e.target.value)">
          <option v-for="y in years" :key="y" :value="y">{{ y }}</option>
        </select>
      </div>
    </div>
  </div>
</template>

<script setup>
const props = defineProps({
  from: { type: Object, required: true },
  to: { type: Object, required: true },
})
const emit = defineEmits(['update:from', 'update:to'])

const months = [
  { value: 1, label: 'Jan' }, { value: 2, label: 'Feb' }, { value: 3, label: 'Mar' },
  { value: 4, label: 'Apr' }, { value: 5, label: 'May' }, { value: 6, label: 'Jun' },
  { value: 7, label: 'Jul' }, { value: 8, label: 'Aug' }, { value: 9, label: 'Sep' },
  { value: 10, label: 'Oct' }, { value: 11, label: 'Nov' }, { value: 12, label: 'Dec' },
]

const currentYear = new Date().getFullYear()
const years = Array.from({ length: 4 }, (_, i) => currentYear - 3 + i)

function update(which, field, val) {
  const updated = { ...(which === 'from' ? props.from : props.to), [field]: val }
  emit(`update:${which}`, updated)
}
</script>
