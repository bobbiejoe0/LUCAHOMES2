import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDb, isMongoConfigured, toObjectId } from '../../lib/mongo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Basic CORS support
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'DELETE, PUT, PATCH, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (!['DELETE', 'PUT', 'PATCH'].includes(req.method || '')) {
    res.setHeader('Allow', 'DELETE, PUT, PATCH')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  // Graceful fallback when MongoDB is not configured
  if (!isMongoConfigured()) {
    return res.status(501).json({ error: 'Write operations unavailable: MongoDB not configured' })
  }

  const { id } = req.query
  if (!id || Array.isArray(id)) {
    return res.status(400).json({ error: 'Missing review id' })
  }
  const _id = toObjectId(id as string)
  if (!_id) {
    return res.status(400).json({ error: 'Invalid review id' })
  }

  try {
    const db = await getDb()
    if (req.method === 'DELETE') {
      const result = await db.collection('reviews').deleteOne({ _id })
      if (!result.acknowledged) return res.status(400).json({ error: 'Delete failed' })
      return res.status(200).json({ ok: true })
    }

    // Update
    const body = req.body
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid request body' })
    }
    const now = new Date().toISOString()
    const updateDoc = { ...body, updated_at: now }
    const result = await db.collection('reviews').updateOne({ _id }, { $set: updateDoc })
    if (!result.acknowledged) return res.status(400).json({ error: 'Update failed' })
    return res.status(200).json({ ok: true })
  } catch (err: any) {
    console.error('Review API error:', err)
    return res.status(500).json({ error: err?.message || 'Unexpected server error' })
  }
}