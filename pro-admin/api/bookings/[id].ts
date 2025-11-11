import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDb, isMongoConfigured, toObjectId } from '../../lib/mongo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Basic CORS support
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (!['GET', 'PUT', 'PATCH', 'DELETE'].includes(req.method || '')) {
    res.setHeader('Allow', 'GET, PUT, PATCH, DELETE')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  if (!isMongoConfigured()) {
    return res.status(501).json({ error: 'Write operations unavailable: MongoDB not configured' })
  }

  const { id } = req.query
  if (!id || Array.isArray(id)) {
    return res.status(400).json({ error: 'Missing booking id' })
  }
  const _id = toObjectId(id as string)
  if (!_id) {
    return res.status(400).json({ error: 'Invalid booking id' })
  }

  try {
    const db = await getDb()

    if (req.method === 'GET') {
      const item = await db.collection('bookings').findOne({ _id })
      if (!item) return res.status(404).json({ error: 'Not found' })
      const { _id: idVal, ...rest } = item
      return res.status(200).json({ id: idVal.toString(), ...rest })
    }

    if (req.method === 'DELETE') {
      const result = await db.collection('bookings').deleteOne({ _id })
      if (!result.acknowledged) return res.status(400).json({ error: 'Delete failed' })
      return res.status(200).json({ ok: true })
    }

    const body = req.body
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid request body' })
    }

    const now = new Date().toISOString()
    const updateDoc = { ...body, updated_at: now }
    const result = await db.collection('bookings').updateOne({ _id }, { $set: updateDoc })
    if (!result.acknowledged) return res.status(400).json({ error: 'Update failed' })
    return res.status(200).json({ ok: true })
  } catch (err: any) {
    console.error('Booking API error:', err)
    return res.status(500).json({ error: err?.message || 'Unexpected server error' })
  }
}