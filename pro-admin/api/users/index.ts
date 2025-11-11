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

  if (!['GET', 'POST'].includes(req.method || '')) {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  if (!isMongoConfigured()) {
    if (req.method === 'GET') {
      return res.status(200).json({ data: [] })
    }
    return res.status(501).json({ error: 'Write operations unavailable: MongoDB not configured' })
  }

  try {
    const db = await getDb()

    if (req.method === 'GET') {
      const { status } = req.query
      const query: any = {}
      if (status && typeof status === 'string') query.status = status

      const items = await db
        .collection('users')
        .find(query)
        .sort({ created_at: -1 })
        .toArray()
      const data = items.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest }))
      return res.status(200).json({ data })
    }

    if (req.method === 'POST') {
      const body = req.body
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Invalid request body' })
      }
      const now = new Date().toISOString()
      const doc = {
        email: String(body.email),
        full_name: body.full_name ? String(body.full_name) : undefined,
        phone: body.phone ? String(body.phone) : undefined,
        status: body.status ? String(body.status) : 'active',
        created_at: body.created_at || now,
        last_sign_in_at: body.last_sign_in_at || undefined,
        updated_at: now,
      }
      const result = await db.collection('users').insertOne(doc)
      return res.status(200).json({ id: result.insertedId.toString(), ok: true })
    }
  } catch (err: any) {
    console.error('[api/users] error:', err?.message, err?.stack)
    // Fallback to empty list for GET to avoid UI breakage
    if (req.method === 'GET') {
      return res.status(200).json({ data: [] })
    }
    return res.status(500).json({ error: err?.message || 'Unexpected server error' })
  }
}