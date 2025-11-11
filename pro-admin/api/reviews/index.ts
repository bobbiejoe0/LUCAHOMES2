import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDb, isMongoConfigured } from '../../lib/mongo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Basic CORS support
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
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
    const { property_id } = req.query
    const query: any = {}
    if (property_id && typeof property_id === 'string') {
      query.property_id = property_id
    }

    const items = await db
      .collection('reviews')
      .find(query)
      .sort({ created_at: -1 })
      .toArray()

    const data = items.map(({ _id, ...rest }: any) => ({ id: _id.toString(), ...rest }))
    return res.status(200).json({ data })
  } catch (err: any) {
    console.error('Reviews list API error:', err)
    return res.status(500).json({ error: err?.message || 'Unexpected server error' })
  }
}