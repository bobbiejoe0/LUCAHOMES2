import { getDb, isMongoConfigured } from '../_lib/mongo.js'

// Read-only properties list for the public website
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

  // Graceful fallback when MongoDB is not configured
  if (!isMongoConfigured()) {
    return res.status(200).json({ data: [] })
  }

  try {
    const db = await getDb()
    const items = await db
      .collection('properties')
      .find({})
      .sort({ created_at: -1 })
      .toArray()
    const data = items.map(({ _id, ...rest }: any) => ({ id: _id.toString(), ...rest }))
    return res.status(200).json({ data })
  } catch (err: any) {
    console.error('Public properties list API error:', err)
    return res.status(200).json({ data: [] })
  }
}