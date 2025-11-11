import { getDb, isMongoConfigured, toObjectId } from '../_lib/mongo.js'

// Public reviews API: list and create reviews for properties
export default async function handler(req: any, res: any) {
  // Basic CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  res.setHeader('Content-Type', 'application/json')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  // Graceful fallback when MongoDB is not configured
  if (!isMongoConfigured()) {
    if (req.method === 'GET') return res.status(200).json({ data: [], count: 0 })
    if (req.method === 'POST') return res.status(503).json({ error: 'Database not configured' })
  }

  try {
    const db = await getDb()

    if (req.method === 'GET') {
      const { propertyId } = req.query || {}
      if (!propertyId || typeof propertyId !== 'string') {
        return res.status(400).json({ error: 'Missing propertyId' })
      }
      const pid = toObjectId(propertyId)
      if (!pid) {
        return res.status(400).json({ error: 'Invalid propertyId' })
      }
      const cursor = db
        .collection('reviews')
        .find({ property_id: pid })
        .sort({ created_at: -1 })
      const data = await cursor.toArray()
      const reviews = data.map(({ _id, ...rest }: any) => ({ id: _id.toString(), ...rest }))
      return res.status(200).json({ data: reviews, count: reviews.length })
    }

    if (req.method === 'POST') {
      const body = req.body || {}
      const { propertyId, userId, name, rating, comment } = body
      if (!propertyId || typeof propertyId !== 'string') {
        return res.status(400).json({ error: 'propertyId required' })
      }
      const pid = toObjectId(propertyId)
      if (!pid) {
        return res.status(400).json({ error: 'Invalid propertyId' })
      }

      const cleanRating = Number(rating)
      if (!Number.isFinite(cleanRating) || cleanRating < 1 || cleanRating > 5) {
        return res.status(400).json({ error: 'rating must be 1-5' })
      }
      const cleanComment = typeof comment === 'string' ? comment.trim() : ''
      const cleanName = typeof name === 'string' ? name.trim() : ''

      if (!cleanComment) {
        return res.status(400).json({ error: 'comment required' })
      }
      if (!cleanName && !userId) {
        return res.status(400).json({ error: 'name required for guests' })
      }

      const doc = {
        property_id: pid,
        user_id: typeof userId === 'string' && userId ? userId : null,
        name: cleanName || null,
        rating: cleanRating,
        comment: cleanComment,
        created_at: new Date(),
      }

      const result = await db.collection('reviews').insertOne(doc as any)
      const inserted = { id: result.insertedId.toString(), ...doc }
      console.info('Review created:', { propertyId, userId: doc.user_id, rating: doc.rating })
      return res.status(201).json({ data: inserted })
    }

    res.setHeader('Allow', 'GET, POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  } catch (err: any) {
    console.error('Public reviews API error:', err)
    return res.status(500).json({ error: 'Internal Server Error' })
  }
}