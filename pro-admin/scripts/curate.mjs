// Curation script: trims non-apartment sections to 5 items and updates details
// Usage:
//   node scripts/curate.mjs --base https://your-app.vercel.app --apply
// Options:
//   --base   Required. Base URL of deployed app (e.g. https://pro-admin-xyz.vercel.app)
//   --apply  Perform changes. Without this flag, runs in dry-run mode.

const args = process.argv.slice(2)
const getArg = (name) => {
  const idx = args.indexOf(name)
  if (idx === -1) return null
  const next = args[idx + 1]
  return next && !next.startsWith('--') ? next : null
}
const hasFlag = (name) => args.includes(name)

// Accept --base <url> or positional first non-flag arg
const positional = args.find((a) => !a.startsWith('--')) || null
const BASE = getArg('--base') || positional
const APPLY = hasFlag('--apply')

if (!BASE) {
  console.error('Error: Missing --base. Example: node scripts/curate.mjs --base https://pro-admin-xyz.vercel.app --apply')
  process.exit(1)
}

const api = (path) => `${BASE.replace(/\/$/, '')}${path.startsWith('/') ? '' : '/'}${path}`

const sleep = (ms) => new Promise((r) => setTimeout(r, ms))

async function getProperties() {
  const url = api('/api/properties')
  const res = await fetch(url, { headers: { 'Accept': 'application/json' } })
  if (!res.ok) throw new Error(`GET /properties failed: ${res.status}`)
  const json = await res.json()
  return Array.isArray(json.data) ? json.data : []
}

async function deleteProperty(id) {
  const url = api(`/api/properties/${id}`)
  const res = await fetch(url, { method: 'DELETE' })
  if (!res.ok) {
    const txt = await res.text().catch(() => '')
    throw new Error(`DELETE ${id} failed: ${res.status} ${txt}`)
  }
  return true
}

async function updateProperty(id, update) {
  const url = api(`/api/properties/${id}`)
  const res = await fetch(url, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(update),
  })
  if (!res.ok) {
    const txt = await res.text().catch(() => '')
    throw new Error(`PUT ${id} failed: ${res.status} ${txt}`)
  }
  return true
}

// Realistic content helpers
const locations = ['Lekki Phase 1, Lagos', 'Victoria Island, Lagos', 'Ikoyi, Lagos', 'Ikeja GRA, Lagos', 'Banana Island, Lagos']
const pick = (arr, i) => arr[i % arr.length]

function realisticUpdate(section, item, i) {
  const baseTitle = item.title || 'Property'
  const titlesBySection = {
    'boat': ['24ft Speedboat with Captain', 'Luxury Yacht Charter (40ft)', 'Lagos Lagoon Cruise Boat', 'Fishing Boat – Outboard Motor', 'Family Pontoon Boat'],
    'beach house': ['Oceanfront Beach House', 'Private Beach Villa', 'Coastal Retreat Cottage', 'Palm Grove Beach Bungalow', 'Modern Seaside Duplex'],
    'building and selling': ['4-Bedroom Detached Duplex – Off-Plan', 'Contemporary Terrace – Shell Finish', 'Luxury Mansion – Smart Home Ready', 'Serviced Apartments – Investment Units', 'Premium Plot – Gated Estate'],
    'furniture': ['Italian Leather Sofa Set', 'Solid Oak Dining Table (8-Seater)', 'King-Size Orthopedic Bedframe', 'Modular Wardrobe – Sliding Doors', 'Ergonomic Office Chair – Mesh'],
    'cars': ['Toyota Camry XSE 2021', 'Mercedes-Benz GLE 350 2019', 'Lexus RX 350 2020', 'Honda Accord Sport 2022', 'Range Rover Evoque 2018'],
  }

  const descriptionsBySection = {
    'boat': 'Meticulously maintained vessel with safety gear, professional captain, and comfortable seating. Ideal for lagoon tours, events, and private charters.',
    'beach house': 'Bright, airy interiors with direct beach access, modern kitchen, backup power, and security. Perfect for weekend escapes and family stays.',
    'building and selling': 'High-quality construction with premium finishes, ample parking, and modern utilities. Title documents available. Flexible payment options.',
    'furniture': 'Durable, premium materials with a contemporary design. Inspected and ready for delivery. Free installation within Lagos.',
    'cars': 'Clean title, low mileage, regularly serviced. Full inspection report available. Warranty on engine and transmission.',
  }

  const priceRanges = {
    'boat': [25000000, 45000000],
    'beach house': [150000000, 350000000],
    'building and selling': [80000000, 250000000],
    'furniture': [150000, 2500000],
    'cars': [3500000, 45000000],
  }

  const [minP, maxP] = priceRanges[section] || [item.price || 0, item.price || 0]
  const price = Math.max(minP, Math.min(maxP, item.price || ((minP + maxP) / 2)))

  const update = {
    title: `${pick(titlesBySection[section] || [baseTitle], i)}`,
    description: descriptionsBySection[section] || item.description || baseTitle,
    price,
    location: pick(locations, i),
    status: item.status && ['available', 'booked', 'maintenance'].includes(item.status) ? item.status : 'available',
  }
  return update
}

async function main() {
  console.log(`Base: ${BASE}`)
  console.log(`Mode: ${APPLY ? 'APPLY' : 'DRY-RUN'}`)
  const props = await getProperties()
  console.log(`Fetched ${props.length} properties`)

  // Group by section
  const groups = new Map()
  for (const p of props) {
    const sec = (p.section || 'unknown').toLowerCase()
    const arr = groups.get(sec) || []
    arr.push(p)
    groups.set(sec, arr)
  }

  const targetSections = Array.from(groups.keys()).filter((s) => s !== 'apartment')
  for (const sec of targetSections) {
    const arr = groups.get(sec) || []
    // Sort by created_at desc if available
    arr.sort((a, b) => String(b.created_at || '').localeCompare(String(a.created_at || '')))
    const keep = arr.slice(0, 5)
    const drop = arr.slice(5)
    console.log(`Section '${sec}': keep ${keep.length}, drop ${drop.length}`)

    // Delete extras
    for (const d of drop) {
      console.log(` - DELETE ${sec} -> ${d.id} | ${d.title || ''}`)
      if (APPLY) {
        try {
          await deleteProperty(d.id)
          await sleep(150)
        } catch (e) {
          console.warn(`   Delete failed for ${d.id}: ${e.message}`)
        }
      }
    }

    // Update kept items with realistic details
    for (let i = 0; i < keep.length; i++) {
      const k = keep[i]
      const update = realisticUpdate(sec, k, i)
      console.log(` - UPDATE ${sec} -> ${k.id} |`, update)
      if (APPLY) {
        try {
          await updateProperty(k.id, update)
          await sleep(150)
        } catch (e) {
          console.warn(`   Update failed for ${k.id}: ${e.message}`)
        }
      }
    }
  }

  console.log('Curation done.')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})