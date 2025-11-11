import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDb, isMongoConfigured, toObjectId } from '../../lib/mongo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  // Basic CORS support
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (!['GET', 'DELETE', 'PUT', 'PATCH'].includes(req.method || '')) {
    res.setHeader('Allow', 'GET, DELETE, PUT, PATCH')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  // Graceful fallback when MongoDB is not configured
  if (!isMongoConfigured()) {
    return res.status(501).json({ error: 'Write operations unavailable: MongoDB not configured' })
  }

  let idParam = Array.isArray(req.query.id) ? req.query.id[0] : (req.query.id as string | undefined)
  if (!idParam) {
    const url = req.url || ''
    const match = url.match(/\/_next\/data\/[^/]+\/api\/properties\/([^/?#]+)/) || url.match(/\/api\/properties\/([^/?#]+)/)
    if (match && match[1]) {
      idParam = match[1]
    }
  }
  if (!idParam) {
    return res.status(400).json({ error: 'Missing property id' })
  }
  // Accept both ObjectId and string ids in DB
  const objectId = toObjectId(String(idParam))

  try {
    if (req.method === 'GET') {
      const db = await getDb()
      const doc = await db.collection('properties').findOne({
        $or: [
          ...(objectId ? [{ _id: objectId }] : []),
          { _id: String(idParam) },
          { id: String(idParam) },
        ],
      })
      if (!doc) return res.status(404).json({ error: 'Not found' })
      const { _id: oid, ...rest } = doc as any
      return res.status(200).json({ data: { id: oid.toString(), ...rest } })
    }

    if (req.method === 'DELETE') {
      const db = await getDb()
      const result = await db.collection('properties').deleteOne({
        $or: [
          ...(objectId ? [{ _id: objectId }] : []),
          { _id: String(idParam) },
          { id: String(idParam) },
        ],
      })
      if (!result.acknowledged) return res.status(400).json({ error: 'Delete failed' })
      return res.status(200).json({ ok: true })
    }

    // Update
    const body = req.body
    if (!body || typeof body !== 'object') {
      return res.status(400).json({ error: 'Invalid request body' })
    }
    const db = await getDb()
    const now = new Date().toISOString()
    const updateDoc = { ...body, updated_at: now }
    const result = await db.collection('properties').updateOne(
      {
        $or: [
          ...(objectId ? [{ _id: objectId }] : []),
          { _id: String(idParam) },
          { id: String(idParam) },
        ],
      },
      { $set: updateDoc },
    )
    if (!result.acknowledged) return res.status(400).json({ error: 'Update failed' })
    return res.status(200).json({ ok: true })
  } catch (err: any) {
    console.error('Property API error:', err)
    return res.status(500).json({ error: err?.message || 'Unexpected server error' })
  }
}