const cache = new Map()

export async function cachedFetch(url) {
  if (cache.has(url)) return cache.get(url)
  const res = await fetch(url)
  if (res.status === 404) return null
  if (!res.ok) throw new Error(`${res.status} ${res.statusText}`)
  const text = await res.text()
  cache.set(url, text)
  return text
}
