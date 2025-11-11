import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDb, isMongoConfigured } from '../../../lib/mongo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(200).end()

  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  if (!isMongoConfigured()) {
    return res.status(200).json({
      data: {
        totalProperties: 0,
        totalUsers: 0,
        totalBookings: 0,
        averageRating: 0,
        occupancyRate: 0,
        bookingsGrowth: 0,
        usersGrowth: 0,
        propertiesGrowth: 0,
      },
    })
  }

  try {
    const db = await getDb()
    const [propertiesCount, usersCount, bookingsCount] = await Promise.all([
      db.collection('properties').countDocuments({}),
      db.collection('users').countDocuments({}),
      db.collection('bookings').countDocuments({}),
    ])

    return res.status(200).json({
      data: {
        totalProperties: propertiesCount,
        totalUsers: usersCount,
        totalBookings: bookingsCount,
        averageRating: 0,
        occupancyRate: 0,
        bookingsGrowth: 0,
        usersGrowth: 0,
        propertiesGrowth: 0,
      },
    })
  } catch (err: any) {
    console.error('[api/stats/overview] error:', err?.message)
    return res.status(500).json({ error: err?.message || 'Unexpected server error' })
  }
}