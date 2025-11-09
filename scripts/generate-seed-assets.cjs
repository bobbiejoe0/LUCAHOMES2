// Scans public/luca-testing folders and generates api/dev/seed-assets.json
// Sections supported: cars, apartment, boat, building and selling, beach house, furniture
// Image/video extensions supported: .jpg, .jpeg, .png, .webp, .mp4
const fs = require('fs')
const path = require('path')

const PUBLIC_DIR = path.join(process.cwd(), 'public')
const ROOT_DIR = process.cwd()
const SRC_DIR = path.join(PUBLIC_DIR, 'luca-testing')
const OUT_DIR = path.join(ROOT_DIR, 'api', 'dev')
const OUT_FILE = path.join(OUT_DIR, 'seed-assets.json')

const IMAGE_EXTS = ['.jpg', '.jpeg', '.png', '.webp']
const VIDEO_EXTS = ['.mp4']

const canonical = (name) => {
  const n = name.toLowerCase().replace(/[_-]+/g, ' ').trim()
  if (['car', 'cars'].includes(n)) return 'cars'
  if (['apartment', 'apartments', 'property', 'properties'].includes(n)) return 'apartment'
  if (['boat', 'boats'].includes(n)) return 'boat'
  if (['building and selling', 'building & selling', 'building', 'construction'].includes(n)) return 'building and selling'
  if (['beach house', 'beach houses', 'beach'].includes(n)) return 'beach house'
  if (['furniture'].includes(n)) return 'furniture'
  return null
}

function scanSection(dirPath, webBase) {
  const images = []
  const videos = []
  const items = fs.readdirSync(dirPath, { withFileTypes: true })
  for (const entry of items) {
    if (!entry.isFile()) continue
    const ext = path.extname(entry.name).toLowerCase()
    const webPath = path.posix.join('/', webBase.replace(/\\/g, '/'), entry.name)
    if (IMAGE_EXTS.includes(ext)) images.push(webPath)
    else if (VIDEO_EXTS.includes(ext)) videos.push(webPath)
  }
  return { images, videos }
}

function main() {
  if (!fs.existsSync(SRC_DIR)) {
    console.error(`Source directory not found: ${SRC_DIR}`)
    console.error('Create public/luca-testing with subfolders per section to use local assets.')
    process.exitCode = 1
  }

  const manifest = {}
  const entries = fs.readdirSync(SRC_DIR, { withFileTypes: true })
  for (const entry of entries) {
    if (!entry.isDirectory()) continue
    const canon = canonical(entry.name)
    if (!canon) {
      console.warn(`Skipping unknown folder: ${entry.name}`)
      continue
    }
    const abs = path.join(SRC_DIR, entry.name)
    const rel = path.posix.join('luca-testing', entry.name)
    const { images, videos } = scanSection(abs, rel)
    manifest[canon] = { images, videos }
  }

  if (!fs.existsSync(OUT_DIR)) fs.mkdirSync(OUT_DIR, { recursive: true })
  fs.writeFileSync(OUT_FILE, JSON.stringify(manifest, null, 2), 'utf-8')
  console.log(`Wrote manifest: ${OUT_FILE}`)
}

main()