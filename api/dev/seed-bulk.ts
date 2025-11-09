import { getDb, isMongoConfigured } from '../_lib/mongo.js'
import fs from 'fs'
import path from 'path'

export default async function handler(req: any, res: any) {
  // Basic CORS
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') {
    return res.status(200).end()
  }

  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST')
    return res.status(405).json({ error: 'Method Not Allowed' })
  }

  if (!isMongoConfigured()) {
    return res.status(501).json({ error: 'Write operations unavailable: MongoDB not configured' })
  }

  const body = req.body || {}
  const countPerCategory = typeof body.count === 'number' ? Math.max(1, Math.min(50, body.count)) : 10
  // Use precise section names aligned with the app types
  const categories = [
    { name: 'Car', section: 'cars', keyword: 'car' },
    { name: 'Apartment', section: 'apartment', keyword: 'apartment' },
    { name: 'Boat', section: 'boat', keyword: 'boat' },
    { name: 'Building & Selling', section: 'building and selling', keyword: 'construction+building' },
    { name: 'Beach House', section: 'beach house', keyword: 'beach+house' },
    { name: 'Furniture', section: 'furniture', keyword: 'furniture' }
  ]
  const locations = ['Lagos, Nigeria', 'Abuja, Nigeria', 'Port Harcourt, Nigeria', 'Ibadan, Nigeria', 'Lekki, Lagos', 'Victoria Island, Lagos', 'Ikoyi, Lagos']
  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
  const now = new Date().toISOString()
  // Try loading asset manifest generated from local files or blob uploads
  type AssetSet = { images?: string[]; videos?: string[] }
  type AssetManifest = Record<string, AssetSet>
  const manifestPath = path.join(process.cwd(), 'api', 'dev', 'seed-assets.json')
  let assets: AssetManifest | null = null
  try {
    if (fs.existsSync(manifestPath)) {
      const raw = fs.readFileSync(manifestPath, 'utf-8')
      const json = JSON.parse(raw)
      // Normalize keys to lower-case
      assets = Object.fromEntries(
        Object.entries(json || {}).map(([k, v]) => [k.toLowerCase(), v as AssetSet])
      )
    }
  } catch {
    assets = null
  }
  const pickAsset = (section: string, kind: 'images' | 'videos', index: number): string | undefined => {
    const key = section.toLowerCase()
    const set = assets?.[key]
    const list = set?.[kind]
    if (Array.isArray(list) && list.length > 0) {
      return list[index % list.length]
    }
    return undefined
  }
  function makeImage(keyword: string, i: number) {
    const w = 1200, h = 800
    return `https://source.unsplash.com/random/${w}x${h}/?${keyword}&sig=${Date.now()}-${i}`
  }
  function makeDoc(cat: { name: string, section: string, keyword: string }, i: number) {
    const base: any = {
      title: `${cat.name} ${i + 1}`,
      description: `Quality ${cat.name.toLowerCase()} listing by Luca Homes. Professionally curated and ready for inspection.`,
      price_per_night: rand(25000, 250000),
      location: locations[rand(0, locations.length - 1)],
      rating: Number((Math.random() * 1.5 + 3.5).toFixed(1)),
      total_reviews: rand(5, 200),
      created_at: now,
      updated_at: now,
      status: 'available',
      section: cat.section,
      whatsapp_number: `+23481${String(rand(10000000, 99999999))}`,
      property_type: cat.name,
      image_url: pickAsset(cat.section, 'images', i) || makeImage(cat.keyword, i),
      images: [
        pickAsset(cat.section, 'images', i) || makeImage(cat.keyword, i),
        pickAsset(cat.section, 'images', i + 1) || makeImage(cat.keyword, i + 1),
        pickAsset(cat.section, 'images', i + 2) || makeImage(cat.keyword, i + 2)
      ],
      video_url: pickAsset(cat.section, 'videos', i) || ''
    }
    if (cat.name !== 'Car' && cat.name !== 'Furniture') {
      Object.assign(base, {
        bedrooms: rand(1, 5),
        bathrooms: rand(1, 4),
        max_guests: rand(2, 8),
        area_sqft: rand(600, 3500),
        amenities: ['WiFi', 'Parking', 'Air Conditioning'].slice(0, rand(1, 3)),
        house_rules: ['No smoking', 'No loud music after 10pm'].slice(0, rand(1, 2)),
        check_in_time: '14:00',
        check_out_time: '11:00',
        cancellation_policy: 'Free cancellation within 48 hours'
      })
    }
    return base
  }
  try {
    const db = await getDb()
    const docs: any[] = []
    categories.forEach(cat => {
      for (let i = 0; i < countPerCategory; i++) {
        docs.push(makeDoc(cat, i))
      }
    })
    const result = await db.collection('properties').insertMany(docs, { ordered: false })
    const insertedCount = (result as any)?.insertedCount || docs.length
    return res.status(201).json({ ok: true, insertedCount })
  } catch (err: any) {
    console.error('Serverless bulk seed error:', err)
    return res.status(500).json({ error: 'Unexpected server error' })
  }
}