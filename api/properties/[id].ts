import { getDb, isMongoConfigured, toObjectId } from '../_lib/mongo.js'

// Read-only property detail for the public website
export default async function handler(req: any, res: any) {
  // Basic CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Content-Type', 'application/json')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  // Graceful global fallback when MongoDB is not configured on Vercel
  if (!isMongoConfigured()) {
    return res.status(200).json({ data: null })
  }

  const { id } = req.query
  if (!id || Array.isArray(id)) {
    return res.status(400).json({ error: 'Missing property id' })
  }
  const _id = toObjectId(id as string)

  try {
    const db = await getDb()
    const doc = await db.collection('properties').findOne(
      _id ? { _id } : { _id: id }
    )
    if (!doc) return res.status(200).json({ data: null })
    const { _id: oid, ...rest } = doc as any
    return res.status(200).json({ data: { id: oid?.toString?.() || String(oid), ...rest } })
  } catch (err: any) {
    console.error('Public property detail API error:', err)
    return res.status(200).json({ data: null })
  }
}