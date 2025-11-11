import type { VercelRequest, VercelResponse } from '@vercel/node'
import { isMongoConfigured } from '../../lib/mongo.js'

export default async function handler(req: VercelRequest, res: VercelResponse) {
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
  try {
    const configured = isMongoConfigured()
    console.log('[api/mongo-check] configured =', configured, 'env has uri =', !!process.env.MONGODB_URI)
    return res.status(200).json({ configured })
  } catch (err: any) {
    console.error('[api/mongo-check] error', err?.message, err?.stack)
    return res.status(200).json({ configured: false, error: err?.message })
  }
}