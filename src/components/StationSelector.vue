<template>
  <div class="station-selector">
    <label class="field-label">Station</label>
    <input
      class="text-input"
      type="text"
      autocomplete="off"
      placeholder="e.g. București Nord"
      :value="modelValue"
      @input="onInput"
      @keydown="onKeydown"
      @focus="open = true"
      @blur="scheduleClose"
    />
    <ul v-if="open && suggestions.length" class="dropdown" role="listbox">
      <li
        v-for="(s, i) in suggestions"
        :key="s"
        class="dropdown-item"
        :class="{ active: i === cursor }"
        @mousedown.prevent="select(s)"
      >{{ s }}</li>
    </ul>
  </div>
</template>

<script setup>
import { ref, computed } from 'vue'

const props = defineProps({
  modelValue: String,
  stations: { type: Array, default: () => [] },
})
const emit = defineEmits(['update:modelValue'])

const open = ref(false)
const cursor = ref(-1)

const suggestions = computed(() => {
  const q = (props.modelValue || '').toLowerCase()
  if (!q) return []
  return props.stations.filter(s => s.toLowerCase().includes(q)).slice(0, 10)
})

function onInput(e) {
  emit('update:modelValue', e.target.value)
  cursor.value = -1
  open.value = true
}

function onKeydown(e) {
  if (!open.value || !suggestions.value.length) return
  if (e.key === 'ArrowDown') {
    e.preventDefault()
    cursor.value = Math.min(cursor.value + 1, suggestions.value.length - 1)
  } else if (e.key === 'ArrowUp') {
    e.preventDefault()
    cursor.value = Math.max(cursor.value - 1, -1)
  } else if (e.key === 'Enter' && cursor.value >= 0) {
    e.preventDefault()
    select(suggestions.value[cursor.value])
  } else if (e.key === 'Escape') {
    open.value = false
  }
}

function select(name) {
  emit('update:modelValue', name)
  open.value = false
  cursor.value = -1
}

function scheduleClose() {
  setTimeout(() => { open.value = false }, 150)
}
</script>
