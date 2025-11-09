import { MongoClient } from 'mongodb'

// One-off cleanup: reduce specified sections to five items each, sorted by created_at desc
// Sections: boat, furniture, beach house, building and selling (apartment untouched)

async function main() {
  const URI = process.env.MONGODB_URI || 'mongodb+srv://Luca_homes:Luca_homes123@cluster0.mb2h1i9.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'
  const DB_NAME = process.env.MONGODB_DB_NAME || 'Luca_homes'
  const client = new MongoClient(URI)
  await client.connect()
  const db = client.db(DB_NAME)
  const col = db.collection('properties')

  const targetSections = ['boat', 'furniture', 'beach house', 'building and selling']
  const limit = 5

  for (const section of targetSections) {
    const all = await col
      .find({ section })
      .project({ title: 1, section: 1, created_at: 1 })
      .sort({ created_at: -1 })
      .toArray()

    console.log(`Section '${section}' total before:`, all.length)
    const keep = all.slice(0, limit)
    const drop = all.slice(limit)
    if (drop.length === 0) {
      console.log(`No extra items to delete in section '${section}'.`)
      continue
    }

    const dropIds = drop.map(d => d._id)
    const res = await col.deleteMany({ _id: { $in: dropIds } })
    console.log(`Deleted ${res.deletedCount} from '${section}'. Kept ${keep.length}.`)
    console.log(`Deleted IDs from '${section}':`, dropIds.map(id => id.toString()))
  }

  // Summary counts after cleanup
  const props = await col.find({}).project({ section: 1 }).toArray()
  const counts = props.reduce((acc, p) => {
    const s = (p.section || 'Unknown')
    acc[s] = (acc[s] || 0) + 1
    return acc
  }, /** @type {Record<string, number>} */ ({}))
  console.log('Counts by section after cleanup:', counts)

  await client.close()
}

main().catch(err => {
  console.error('cleanup-sections error:', err)
  process.exit(1)
})