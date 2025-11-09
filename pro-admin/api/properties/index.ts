import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDb, isMongoConfigured } from '../../lib/mongo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Basic CORS support
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }
  // Graceful fallback when MongoDB is not configured
  if (!isMongoConfigured()) {
    if (req.method === 'GET') {
      return res.status(200).json({ data: [] })
    }
    res.setHeader('Allow', 'GET, POST')
    return res.status(501).json({ error: 'Write operations unavailable: MongoDB not configured' })
  }

  if (req.method === 'GET') {
    try {
      const db = await getDb()
      const items = await db
        .collection('properties')
        .find({})
        .sort({ created_at: -1 })
        .toArray()
      const data = items.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest }))
      return res.status(200).json({ data })
    } catch (err: any) {
      console.error('[api/properties] list error:', err?.message, err?.stack)
      // Fallback to empty list to avoid breaking UI
      return res.status(200).json({ data: [] })
    }
  }

  if (req.method === 'POST') {
    try {
      const body = req.body
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Invalid request body' })
      }
      const db = await getDb()
      const now = new Date().toISOString()
      const doc = {
        ...body,
        status: body.status ? String(body.status) : 'available',
        created_at: body.created_at || now,
        updated_at: now,
      }
      const result = await db.collection('properties').insertOne(doc)
      return res.status(200).json({ id: result.insertedId.toString(), ok: true })
    } catch (err: any) {
      console.error('[api/properties] create error:', err?.message, err?.stack)
      return res.status(500).json({ error: err?.message || 'Unexpected server error' })
    }
  }

  res.setHeader('Allow', 'GET, POST')
  return res.status(405).json({ error: 'Method Not Allowed' })
}