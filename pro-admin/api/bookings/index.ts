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

  // Only allow GET and POST
  if (!['GET', 'POST'].includes(req.method || '')) {
    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  // Graceful fallback when MongoDB is not configured
  if (!isMongoConfigured()) {
    if (req.method === 'GET') {
      return res.status(200).json({ data: [] })
    }
    return res.status(501).json({ error: 'Write operations unavailable: MongoDB not configured' })
  }

  try {
    const db = await getDb()

    if (req.method === 'GET') {
      // Optional filters
      const { status, property_id, limit } = req.query
      const query: any = {}
      if (status && typeof status === 'string') query.booking_status = status
      if (property_id && typeof property_id === 'string') query.property_id = property_id

      const cursor = db
        .collection('bookings')
        .find(query)
        .sort({ created_at: -1 })

      // Optional limit for recent activities
      if (typeof limit === 'string') {
        const l = parseInt(limit, 10)
        if (!Number.isNaN(l) && l > 0 && l <= 100) {
          cursor.limit(l)
        }
      }

      const bookings = await cursor.toArray()

      // Enrich with property info in one batch
      const propIds = Array.from(
        new Set(
          bookings
            .map((b: any) => (b.property_id?.toString?.() || b.property_id))
            .filter(Boolean)
        )
      )
      const properties = propIds.length
        ? await db
            .collection('properties')
            .find({ _id: { $in: propIds.map((id: any) => id) } })
            .toArray()
        : []

      const propMap = new Map<string, any>()
      properties.forEach((p: any) => propMap.set(p._id.toString(), p))

      const data = bookings.map((b: any) => {
        const { _id, ...rest } = b
        const pid = (b.property_id?.toString?.() || b.property_id || '') as string
        const prop = pid ? propMap.get(pid) : null
        return {
          id: _id.toString(),
          ...rest,
          property_title: prop?.title || undefined,
          property_location: prop?.location || undefined,
        }
      })

      return res.status(200).json({ data })
    }

    if (req.method === 'POST') {
      const body = req.body
      if (!body || typeof body !== 'object') {
        return res.status(400).json({ error: 'Invalid request body' })
      }

      const required = ['property_id', 'guest_name', 'guest_email', 'check_in_date', 'check_out_date', 'total_amount']
      for (const key of required) {
        if (!(key in body)) {
          return res.status(400).json({ error: `Missing field: ${key}` })
        }
      }

      const now = new Date().toISOString()
      const doc = {
        property_id: String(body.property_id),
        user_id: body.user_id ? String(body.user_id) : undefined,
        guest_name: String(body.guest_name),
        guest_email: String(body.guest_email),
        check_in_date: String(body.check_in_date),
        check_out_date: String(body.check_out_date),
        total_amount: Number(body.total_amount),
        booking_status: body.booking_status ? String(body.booking_status) : 'pending',
        created_at: body.created_at || now,
        updated_at: now,
      }

      const result = await db.collection('bookings').insertOne(doc)
      return res.status(200).json({ id: result.insertedId.toString(), ok: true })
    }
  } catch (err: any) {
    console.error('Bookings API error:', err)
    // Fallback to empty list for GET
    if (req.method === 'GET') {
      return res.status(200).json({ data: [] })
    }
    return res.status(500).json({ error: err?.message || 'Unexpected server error' })
  }
}