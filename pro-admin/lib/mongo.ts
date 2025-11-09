import { ObjectId } from 'mongodb'
let clientPromise: Promise<any> | null = null

const log = (...args: any[]) => {
  try {
    console.log('[mongo]', ...args)
  } catch {}
}

export function isMongoConfigured() {
  const configured = !!process.env.MONGODB_URI
  if (!configured) {
    console.error('[mongo] MONGODB_URI missing')
  }
  return configured
}

export async function getDb(): Promise<any> {
  const uri = process.env.MONGODB_URI as string
  const dbName = (process.env.MONGODB_DB_NAME as string) || 'lucahomes'
  if (!uri) {
    console.error('[mongo] getDb: missing MONGODB_URI')
    throw new Error('MONGODB_URI not configured')
  }
  if (!clientPromise) {
    try {
      log('connecting to client', { dbName })
      const { MongoClient } = await import('mongodb')
      const client = new MongoClient(uri)
      clientPromise = client.connect()
    } catch (err: any) {
      console.error('[mongo] connect error', err?.message, err?.stack)
      clientPromise = null
      throw err
    }
  }
  try {
    const client = await clientPromise
    log('getDb ok', { dbName })
    return client.db(dbName)
  } catch (err: any) {
    console.error('[mongo] getDb await error', err?.message, err?.stack)
    clientPromise = null
    throw err
  }
}

export function toObjectId(id: string) {
  try {
    return new ObjectId(id)
  } catch {
    return null
  }
}