const BASE = 'https://pro-admin-nqq5x4tob-testyemma123-gmailcoms-projects.vercel.app'

async function main() {
  const listUrl = `${BASE}/api/properties`
  const resp = await fetch(listUrl)
  console.log('GET', listUrl, 'status =', resp.status)
  const json = await resp.json().catch(() => ({ data: [] }))
  const items = Array.isArray(json?.data) ? json.data : []
  console.log('Total properties:', items.length)

  const counts = items.reduce((acc, p) => {
    const s = (p.section || 'Unknown')
    acc[s] = (acc[s] || 0) + 1
    return acc
  }, /** @type {Record<string, number>} */ ({}))
  console.log('Counts by section:', counts)

  const cars = items.filter(p => String(p.section).toLowerCase() === 'cars')
  console.log('Cars total:', cars.length)
  console.log('Car titles (up to 15):', cars.slice(0, 15).map(p => p.title))

  // Try to resolve IDs for Car Sample 6..10 and fetch each directly
  for (const n of [6, 7, 8, 9, 10]) {
    const match = cars.find(p => String(p.title).toLowerCase() === `car sample ${n}`.toLowerCase())
    const id = match?.id
    const getUrl = id ? `${BASE}/api/properties/${id}` : null
    if (!id || !getUrl) {
      console.log(`Direct GET for 'Car Sample ${n}': not found in list`)
      continue
    }
    const r = await fetch(getUrl)
    const t = await r.text()
    console.log(`GET ${getUrl} ->`, r.status, t.slice(0, 120))
  }
}

main().catch(err => {
  console.error('check-api error:', err)
  process.exit(1)
})