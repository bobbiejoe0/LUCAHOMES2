import { getDb, isMongoConfigured } from './_lib/mongo.js'
import fs from 'fs'
import path from 'path'

export default async function handler(req: any, res: any) {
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
  const categories = [
    { name: 'Car', section: 'cars', keyword: 'car' },
    { name: 'Apartment', section: 'apartment', keyword: 'apartment' },
    { name: 'Boat', section: 'boat', keyword: 'boat' },
    { name: 'Land', section: 'land', keyword: 'land' },
    { name: 'Building & Selling', section: 'building and selling', keyword: 'construction+building' },
    { name: 'Beach House', section: 'beach house', keyword: 'beach+house' },
    { name: 'Furniture', section: 'furniture', keyword: 'furniture' }
  ]
  const locations = ['Lagos, Nigeria', 'Abuja, Nigeria', 'Port Harcourt, Nigeria', 'Ibadan, Nigeria', 'Lekki, Lagos', 'Victoria Island, Lagos', 'Ikoyi, Lagos']

  const manifestPath = path.join(process.cwd(), 'api', 'dev', 'seed-assets.json')
  let assets: any = null
  if (fs.existsSync(manifestPath)) {
    try {
      assets = JSON.parse(fs.readFileSync(manifestPath, 'utf-8'))
    } catch {
      assets = null
    }
  }

  const rand = (min: number, max: number) => Math.floor(Math.random() * (max - min + 1)) + min
  const pickAsset = (section: string, kind: 'images' | 'videos', index: number): string | undefined => {
    const key = section.toLowerCase()
    const set = assets?.[key]
    const list = set?.[kind]
    if (Array.isArray(list) && list.length > 0) {
      return list[index % list.length]
    }
    return undefined
  }
  const pickImage = (section: string, index: number) =>
    pickAsset(section, 'images', index) || `https://source.unsplash.com/random/800x600?${encodeURIComponent(section)}`
  const pickVideo = (section: string, index: number) => pickAsset(section, 'videos', index)

  const makeDoc = (cat: any, idx: number) => {
    const now = new Date().toISOString()
    const images: string[] = [pickImage(cat.section, idx), pickImage(cat.section, idx + 1)]
    const videoUrl = pickVideo(cat.section, idx)

    // Base document
    const baseDoc: any = {
      title: `${cat.name} Sample ${idx + 1}`,
      description: `Auto-generated ${cat.name} listing seed for ${cat.section}.`,
      section: cat.section,
      location: locations[rand(0, locations.length - 1)],
      whatsapp_number: `+23480${rand(1000000, 9999999)}`,
      latitude: 6.5244 + Math.random() * 0.05,
      longitude: 3.3792 + Math.random() * 0.05,
      images,
      image_url: images[0],
      video_url: videoUrl,
      created_at: now,
      updated_at: now
    }

    // Category-specific pricing and attributes
    if (cat.section === 'cars' || cat.section === 'boat') {
      const rentBase = cat.section === 'cars' ? 15000 : 20000
      const fullBase = cat.section === 'cars' ? 3000000 : 4500000
      baseDoc.rent_price_per_day = rentBase + rand(0, Math.floor(rentBase * 0.5))
      baseDoc.full_price = fullBase + rand(0, Math.floor(fullBase * 0.3))
      // Generic price mirrors full price for cards when needed
      baseDoc.price = baseDoc.full_price
    } else if (cat.section === 'apartment' || cat.section === 'beach house') {
      const nightlyBase = cat.section === 'beach house' ? 250000 : 80000
      baseDoc.price_per_night = nightlyBase + rand(0, Math.floor(nightlyBase * 0.5))
      baseDoc.price = baseDoc.price_per_night
    } else if (cat.section === 'land' || cat.section === 'building and selling') {
      const fullBase = cat.section === 'land' ? 15000000 : 25000000
      baseDoc.full_price = fullBase + rand(0, Math.floor(fullBase * 0.4))
      baseDoc.price = baseDoc.full_price
      // Land dimensions like 100x120
      const w = rand(80, 150)
      const h = rand(80, 150)
      baseDoc.land_dimensions = `${w}x${h}`
    } else {
      const priceBase = cat.section === 'furniture' ? 100 : 100000
      baseDoc.price = priceBase + rand(0, priceBase)
    }

    return baseDoc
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