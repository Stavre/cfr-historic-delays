const REPO = 'Stavre/cfr-data'
const BRANCH = 'master'
const BASE_RAW = `https://raw.githubusercontent.com/${REPO}/refs/heads/${BRANCH}`
function pad(n) {
  return String(n).padStart(2, '0')
}

function sanitizeStation(name) {
  return name.replace(/ /g, '_').replace(/\./g, ',')
}

export function csvUrl(year, month, type, station) {
  const letter = station[0].toUpperCase()
  const safe = sanitizeStation(station)
  return `${BASE_RAW}/aggregated/${year}/${pad(month)}/station/${type}/${letter}/${safe}/delay.csv`
}

export function stationsUrl() {
  return `${BASE_RAW}/stations/latest/stations.csv`
}

