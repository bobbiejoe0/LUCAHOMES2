import { MongoClient, Db, ObjectId } from 'mongodb'

let clientPromise: Promise<MongoClient> | null = null

export function isMongoConfigured() {
  return !!process.env.MONGODB_URI
}

export async function getDb(): Promise<Db> {
  const uri = process.env.MONGODB_URI as string
  const dbName = (process.env.MONGODB_DB_NAME as string) || 'lucahomes'
  if (!uri) {
    throw new Error('MONGODB_URI not configured')
  }
  if (!clientPromise) {
    const client = new MongoClient(uri)
    clientPromise = client.connect()
  }
  const client = await clientPromise
  return client.db(dbName)
}

export function toObjectId(id: string) {
  try {
    return new ObjectId(id)
  } catch {
    return null
  }
}