import { MongoClient } from 'mongodb'

async function main() {
  const URI = 'mongodb+srv://Luca_homes:Luca_homes123@cluster0.mb2h1i9.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'
  const DB_NAME = 'Luca_homes'
  const client = new MongoClient(URI)
  await client.connect()
  const db = client.db(DB_NAME)
  const col = db.collection('properties')

  const props = await col.find({}).project({ title: 1, section: 1, created_at: 1 }).toArray()
  const counts = props.reduce((acc, p) => {
    const s = (p.section || 'Unknown')
    acc[s] = (acc[s] || 0) + 1
    return acc
  }, /** @type {Record<string, number>} */ ({}))

  console.log('Counts by section:', counts)
  const cars = props.filter(p => String(p.section).toLowerCase() === 'cars')
  console.log('Cars total:', cars.length)
  console.log('Car titles (up to 15):', cars.slice(0, 15).map(p => p.title))

  for (const n of [6, 7, 8, 9, 10]) {
    const title = `Car Sample ${n}`
    const doc = await col.findOne({ title })
    console.log(`Find by title '${title}':`, doc ? doc._id : null)
  }

  await client.close()
}

main().catch(err => {
  console.error('check-mongo error:', err)
  process.exit(1)
})