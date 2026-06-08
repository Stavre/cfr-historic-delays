// Parse a CSV string where some fields may be double-quoted.
export function parseCsv(text) {
  const lines = text.trim().split('\n')
  if (lines.length < 2) return []

  const header = splitLine(lines[0])

  return lines.slice(1).map(line => {
    const parts = splitLine(line)
    const row = {}
    header.forEach((h, i) => {
      row[h.trim()] = parts[i] !== undefined ? parts[i].trim() : ''
    })
    return row
  })
}

function splitLine(line) {
  const fields = []
  let current = ''
  let inQuotes = false

  for (let i = 0; i < line.length; i++) {
    const ch = line[i]
    if (ch === '"') {
      inQuotes = !inQuotes
    } else if (ch === ',' && !inQuotes) {
      fields.push(current)
      current = ''
    } else {
      current += ch
    }
  }
  fields.push(current)
  return fields
}

// "DD.MM.YYYY" → sortable "YYYY-MM-DD"
export function normalizeDate(str) {
  if (!str) return ''
  const parts = str.split('.')
  if (parts.length !== 3) return str
  return `${parts[2]}-${parts[1]}-${parts[0]}`
}

// "DD.MM.YYYY HH:MM" → timestamp ms
export function parseTimestamp(str) {
  if (!str) return 0
  const [datePart, timePart] = str.split(' ')
  const d = normalizeDate(datePart)
  return new Date(`${d}T${timePart || '00:00'}:00`).getTime()
}
