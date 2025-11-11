import { MongoClient } from 'mongodb'

async function main() {
  const URI = 'mongodb+srv://Luca_homes:Luca_homes123@cluster0.mb2h1i9.mongodb.net/?retryWrites=true&w=majority&appName=Cluster0'
  const DB_NAME = 'Luca_homes'
  const client = new MongoClient(URI)
  await client.connect()
  const db = client.db(DB_NAME)
  const col = db.collection('properties')

  const cars = await col.find({ section: { $in: ['cars', 'Cars'] } }).sort({ created_at: 1 }).toArray()
  console.log('Cars found:', cars.length)
  const keep = cars.slice(0, 5)
  const drop = cars.slice(5)
  console.log('Keeping IDs:', keep.map(d => d._id))
  console.log('Deleting IDs:', drop.map(d => d._id))

  if (drop.length > 0) {
    const result = await col.deleteMany({ _id: { $in: drop.map(d => d._id) } })
    console.log('DeleteMany result:', result.acknowledged, 'deletedCount=', result.deletedCount)
  } else {
    console.log('No extra cars to delete.')
  }

  const after = await col.find({ section: { $in: ['cars', 'Cars'] } }).toArray()
  console.log('Cars after cleanup:', after.length)
  await client.close()
}

main().catch(err => {
  console.error('cleanup-cars error:', err)
  process.exit(1)
})