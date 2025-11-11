import 'dotenv/config'
import express from 'express'
import { MongoClient, ObjectId } from 'mongodb'
import path from 'path'
import fs from 'fs'
import cors from 'cors'

const app = express()
app.use(cors())
const PORT = process.env.DEV_API_PORT ? Number(process.env.DEV_API_PORT) : 3011

// In-memory fallback store for local development when MongoDB is not configured
// This enables full CRUD without external dependencies
const memStore = new Map()
function genId() {
  return Math.random().toString(36).slice(2) + Date.now().toString(36)
}

let clientPromise = null
function isMongoConfigured() {
  return !!process.env.MONGODB_URI
}
async function getDb() {
  const uri = process.env.MONGODB_URI
  const dbName = process.env.MONGODB_DB_NAME || 'lucahomes'
  if (!uri) throw new Error('MONGODB_URI not configured')
  if (!clientPromise) {
    const client = new MongoClient(uri)
    clientPromise = client.connect()
  }
  const client = await clientPromise
  return client.db(dbName)
}

// Basic CORS
app.use(express.json())
app.use((req, res, next) => {
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, POST, PUT, PATCH, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')
  if (req.method === 'OPTIONS') return res.status(200).end()
  next()
})

// Optional static assets route for local images
const staticDir = path.join(process.cwd(), 'static')
app.use('/api/static', express.static(staticDir))

// Properties list
app.get('/api/properties', async (req, res) => {
  if (!isMongoConfigured()) {
    const data = Array.from(memStore.values())
    return res.status(200).json({ data })
  }
  try {
    const db = await getDb()
    const items = await db
      .collection('properties')
      .find({})
      .sort({ created_at: -1 })
      .toArray()
    const data = items.map(({ _id, ...rest }) => ({ id: _id.toString(), ...rest }))
    return res.status(200).json({ data })
  } catch (err) {
    console.error('Dev API properties list error:', err)
    return res.status(200).json({ data: [] })
  }
})

// Property detail
app.get('/api/properties/:id', async (req, res) => {
  if (!isMongoConfigured()) {
    const { id } = req.params
    const doc = memStore.get(id)
    if (!doc) return res.status(404).json({ error: 'Not found' })
    return res.status(200).json({ data: doc })
  }
  const { id } = req.params
  let query
  try {
    const _id = new ObjectId(id)
    query = { _id }
  } catch {
    // Fallback: support documents with string-based _id
    query = { _id: id }
  }
  try {
    const db = await getDb()
    const doc = await db.collection('properties').findOne(query)
    if (!doc) return res.status(404).json({ error: 'Not found' })
    const { _id: oid, ...rest } = doc
    return res.status(200).json({ data: { id: oid.toString?.() || String(oid), ...rest } })
  } catch (err) {
    console.error('Dev API property detail error:', err)
    return res.status(404).json({ error: 'Not found' })
  }
})

// Property delete
app.delete('/api/properties/:id', async (req, res) => {
  if (!isMongoConfigured()) {
    const { id } = req.params
    const existed = memStore.has(id)
    if (!existed) return res.status(404).json({ error: 'Not found' })
    memStore.delete(id)
    return res.status(200).json({ ok: true })
  }
  const { id } = req.params
  let query
  try {
    const _id = new ObjectId(id)
    query = { _id }
  } catch {
    query = { _id: id }
  }
  try {
    const db = await getDb()
    const result = await db.collection('properties').deleteOne(query)
    if (!result.acknowledged) return res.status(400).json({ error: 'Delete failed' })
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('Dev API property delete error:', err)
    return res.status(500).json({ error: 'Unexpected server error' })
  }
})

// Property update (PUT/PATCH)
app.put('/api/properties/:id', async (req, res) => {
  if (!isMongoConfigured()) {
    const { id } = req.params
    const body = req.body || {}
    const existed = memStore.get(id)
    if (!existed) return res.status(404).json({ error: 'Not found' })
    const now = new Date().toISOString()
    const updateDoc = { ...existed, ...body, id, updated_at: now }
    memStore.set(id, updateDoc)
    return res.status(200).json({ ok: true })
  }
  const { id } = req.params
  const body = req.body || {}
  let query
  try {
    const _id = new ObjectId(id)
    query = { _id }
  } catch {
    query = { _id: id }
  }
  try {
    const db = await getDb()
    const now = new Date().toISOString()
    const updateDoc = { ...body, updated_at: now }
    const result = await db.collection('properties').updateOne(query, { $set: updateDoc })
    if (!result.acknowledged) return res.status(400).json({ error: 'Update failed' })
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('Dev API property update error:', err)
    return res.status(500).json({ error: 'Unexpected server error' })
  }
})
app.patch('/api/properties/:id', async (req, res) => {
  return app._router.handle(req, res)
})

// Property create (POST)
app.post('/api/properties', async (req, res) => {
  if (!isMongoConfigured()) {
    const body = req.body || {}
    try {
      const now = new Date().toISOString()
      const id = genId()
      const doc = {
        id,
        title: body.title,
        description: body.description,
        price_per_night: typeof body.price_per_night === 'number' ? body.price_per_night : body.price,
        price: body.price,
        location: body.location,
        image_url: typeof body.image_url === 'string' ? body.image_url : undefined,
        video_url: body.video_url,
        rating: typeof body.rating === 'number' ? body.rating : body.average_rating,
        total_reviews: typeof body.total_reviews === 'number' ? body.total_reviews : undefined,
        created_at: body.created_at || now,
        updated_at: body.updated_at || now,
        status: body.status,
        section: body.section,
        whatsapp_number: body.whatsapp_number,
        bedrooms: body.bedrooms,
        bathrooms: body.bathrooms,
        max_guests: body.max_guests,
        area_sqft: body.area_sqft || body.area,
        amenities: Array.isArray(body.amenities) ? body.amenities : undefined,
        house_rules: Array.isArray(body.house_rules) ? body.house_rules : undefined,
        check_in_time: body.check_in_time,
        check_out_time: body.check_out_time,
        cancellation_policy: body.cancellation_policy,
        host_name: body.host_name,
        host_avatar: body.host_avatar || body.host_image,
        host_response_rate: body.host_response_rate,
        host_response_time: body.host_response_time,
        instant_book: typeof body.instant_book === 'boolean' ? body.instant_book : undefined,
        images: Array.isArray(body.images) ? body.images : undefined,
        latitude: body.latitude,
        longitude: body.longitude,
        property_type: body.property_type,
        // Optional fees
        cleaning_fee: typeof body.cleaning_fee === 'number' ? body.cleaning_fee : undefined,
        service_fee: typeof body.service_fee === 'number' ? body.service_fee : undefined,
        additional_fees: Array.isArray(body.additional_fees) ? body.additional_fees : undefined
      }
      memStore.set(id, doc)
      return res.status(201).json({ data: doc })
    } catch (err) {
      console.error('Dev API property create (mem) error:', err)
      return res.status(500).json({ error: 'Unexpected server error' })
    }
  }
  const body = req.body || {}
  try {
    const db = await getDb()
    const now = new Date().toISOString()
    // Minimal required fields plus safe defaults
    const doc = {
      // Only use values provided by admin; avoid adding assistant defaults
      title: body.title,
      description: body.description,
      price_per_night: typeof body.price_per_night === 'number' ? body.price_per_night : body.price,
      price: body.price,
      location: body.location,
      image_url: typeof body.image_url === 'string' ? body.image_url : undefined,
      video_url: body.video_url,
      rating: typeof body.rating === 'number' ? body.rating : body.average_rating,
      total_reviews: typeof body.total_reviews === 'number' ? body.total_reviews : undefined,
      created_at: body.created_at || now,
      updated_at: body.updated_at || now,
      status: body.status,
      section: body.section,
      whatsapp_number: body.whatsapp_number,
      bedrooms: body.bedrooms,
      bathrooms: body.bathrooms,
      max_guests: body.max_guests,
      area_sqft: body.area_sqft || body.area,
      amenities: Array.isArray(body.amenities) ? body.amenities : undefined,
      house_rules: Array.isArray(body.house_rules) ? body.house_rules : undefined,
      check_in_time: body.check_in_time,
      check_out_time: body.check_out_time,
      cancellation_policy: body.cancellation_policy,
      host_name: body.host_name,
      host_avatar: body.host_avatar || body.host_image,
      host_response_rate: body.host_response_rate,
      host_response_time: body.host_response_time,
      instant_book: typeof body.instant_book === 'boolean' ? body.instant_book : undefined,
      images: Array.isArray(body.images) ? body.images : undefined,
      latitude: body.latitude,
      longitude: body.longitude,
      property_type: body.property_type,
      // Optional fees
      cleaning_fee: typeof body.cleaning_fee === 'number' ? body.cleaning_fee : undefined,
      service_fee: typeof body.service_fee === 'number' ? body.service_fee : undefined,
      additional_fees: Array.isArray(body.additional_fees) ? body.additional_fees : undefined
    }
    const result = await db.collection('properties').insertOne(doc)
    if (!result.acknowledged) return res.status(400).json({ error: 'Insert failed' })
    const insertedId = result.insertedId
    return res.status(201).json({ data: { id: insertedId.toString(), ...doc } })
  } catch (err) {
    console.error('Dev API property create error:', err)
    return res.status(500).json({ error: 'Unexpected server error' })
  }
})

// Dev seed route: insert a sample property for testing
app.post('/api/dev/seed', async (req, res) => {
  if (!isMongoConfigured()) {
    try {
      const now = new Date().toISOString()
      const id = genId()
      const sample = {
        id,
        title: 'Cozy Beach Apartment',
        description: 'A lovely apartment near the beach with stunning views.',
        price_per_night: 150,
        location: 'Mombasa, Kenya',
        rating: 4.7,
        total_reviews: 23,
        created_at: now,
        updated_at: now,
        status: 'available',
        section: 'property',
        whatsapp_number: '+254700000000',
        bedrooms: 2,
        bathrooms: 1,
        max_guests: 4,
        area_sqft: 900,
        amenities: [],
        house_rules: [],
        check_in_time: '14:00',
        check_out_time: '11:00',
        cancellation_policy: 'Free cancellation within 48 hours',
        host_name: 'Luca Homes',
        host_response_rate: 98,
        host_response_time: 'within an hour',
        instant_book: true,
        latitude: -4.0435,
        longitude: 39.6682,
        property_type: 'Apartment'
      }
      memStore.set(id, sample)
      return res.status(201).json({ data: sample })
    } catch (err) {
      console.error('Dev API seed insert (mem) error:', err)
      return res.status(500).json({ error: 'Unexpected server error' })
    }
  }
  try {
    const db = await getDb()
    const now = new Date().toISOString()
    const sample = {
      title: 'Cozy Beach Apartment',
      description: 'A lovely apartment near the beach with stunning views.',
      price_per_night: 150,
      location: 'Mombasa, Kenya',
      // No default images added here; rely on admin-provided data only
      rating: 4.7,
      total_reviews: 23,
      created_at: now,
      updated_at: now,
      status: 'available',
      section: 'property',
      whatsapp_number: '+254700000000',
      bedrooms: 2,
      bathrooms: 1,
      max_guests: 4,
      area_sqft: 900,
      amenities: [],
      house_rules: [],
      check_in_time: '14:00',
      check_out_time: '11:00',
      cancellation_policy: 'Free cancellation within 48 hours',
      host_name: 'Luca Homes',
      // No default host avatar
      host_response_rate: 98,
      host_response_time: 'within an hour',
      instant_book: true,
      latitude: -4.0435,
      longitude: 39.6682,
      property_type: 'Apartment'
    }
    const result = await db.collection('properties').insertOne(sample)
    if (!result.acknowledged) return res.status(400).json({ error: 'Seed insert failed' })
    const insertedId = result.insertedId
    return res.status(201).json({ data: { id: insertedId.toString(), ...sample } })
  } catch (err) {
    console.error('Dev API seed insert error:', err)
    return res.status(500).json({ error: 'Unexpected server error' })
  }
})

// Bulk seed: insert N properties per category aligned with sections
app.post('/api/dev/seed/bulk', async (req, res) => {
  // Determine seeding mode: use memory when MongoDB is not configured
  const useMemory = !isMongoConfigured()
  const countPerCategory = typeof req.body?.count === 'number' ? Math.max(1, Math.min(50, req.body.count)) : 10
  // Align sections with app and restrict to local luca-testing assets only
  const categories = [
    { name: 'Car', section: 'cars' },
    { name: 'Apartment', section: 'apartment' },
    { name: 'Boat', section: 'boat' },
    { name: 'Building & Selling', section: 'building and selling' },
    { name: 'Beach House', section: 'beach house' },
    { name: 'Furniture', section: 'furniture' }
  ]
  const locations = ['Lagos, Nigeria', 'Abuja, Nigeria', 'Port Harcourt, Nigeria', 'Ibadan, Nigeria', 'Lekki, Lagos', 'Victoria Island, Lagos', 'Ikoyi, Lagos']
  const rand = (min, max) => Math.floor(Math.random() * (max - min + 1)) + min
  const now = new Date().toISOString()
  // Load asset manifest generated by scripts/generate-seed-assets.cjs
  const rootDir = path.resolve(process.cwd(), '..')
  const manifestPath = path.join(rootDir, 'api', 'dev', 'seed-assets.json')
  let assets = null
  try {
    if (fs.existsSync(manifestPath)) {
      const raw = fs.readFileSync(manifestPath, 'utf-8')
      const json = JSON.parse(raw)
      // Normalize keys to lower-case
      assets = Object.fromEntries(Object.entries(json || {}).map(([k, v]) => [k.toLowerCase(), v]))
    }
  } catch {
    assets = null
  }
  const pickAsset = (section, kind, index) => {
    const key = String(section).toLowerCase()
    const set = assets?.[key]
    const list = set?.[kind]
    if (Array.isArray(list) && list.length > 0) {
      return list[index % list.length]
    }
    return undefined
  }
  const pickImage = (section, index) => pickAsset(section, 'images', index)
  const pickVideo = (section, index) => pickAsset(section, 'videos', index)
  function makeDoc(cat, i) {
    // Require local image assets; skip doc if none
    const img1 = pickImage(cat.section, i)
    const img2 = pickImage(cat.section, i + 1)
    if (!img1) return null
    const base = {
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
      image_url: img1,
      images: [img1, img2].filter(Boolean),
      video_url: pickVideo(cat.section, i),
      average_rating: undefined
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
  // Memory fallback: seed into in-memory store when MongoDB is unavailable
  if (useMemory) {
    const docs = []
    categories.forEach(cat => {
      for (let i = 0; i < countPerCategory; i++) {
        const doc = makeDoc(cat, i)
        if (!doc) continue
        const id = genId()
        const fullDoc = { id, ...doc }
        memStore.set(id, fullDoc)
        docs.push(fullDoc)
      }
    })
    return res.status(201).json({ ok: true, insertedCount: docs.length })
  }
  try {
    const db = await getDb()
    const docs = []
    categories.forEach(cat => {
      const sec = String(cat.section).toLowerCase()
      const availableImages = Array.isArray(assets?.[sec]?.images) ? assets[sec].images.length : 0
      const n = Math.min(countPerCategory, availableImages)
      for (let i = 0; i < n; i++) {
        const doc = makeDoc(cat, i)
        if (doc) docs.push(doc)
      }
    })
    const result = await db.collection('properties').insertMany(docs, { ordered: false })
    const insertedCount = result?.insertedCount || docs.length
    return res.status(201).json({ ok: true, insertedCount })
  } catch (err) {
    console.error('Dev API bulk seed error:', err)
    return res.status(500).json({ error: 'Unexpected server error' })
  }
})

// Bookings list
app.get('/api/bookings', async (req, res) => {
  if (!isMongoConfigured()) {
    return res.status(200).json({ data: [] })
  }
  try {
    const { limit, status, property_id } = req.query
    const db = await getDb()
    const q = {}
    if (status && typeof status === 'string') Object.assign(q, { status })
    if (property_id && typeof property_id === 'string') Object.assign(q, { property_id })
    const items = await db
      .collection('bookings')
      .find(q)
      .sort({ created_at: -1 })
      .limit(Number(limit) || 100)
      .toArray()
    const propertyIds = [...new Set(items.map(b => b.property_id).filter(Boolean))]
    const propMap = new Map()
    if (propertyIds.length) {
      const props = await db.collection('properties').find({ id: { $in: propertyIds } }).toArray()
      props.forEach(p => propMap.set(p.id || p._id?.toString?.(), p))
    }
    const data = items.map(({ _id, ...rest }) => {
      const pid = rest.property_id
      const prop = pid ? propMap.get(pid) : null
      const property_title = prop?.title || rest.property_title || ''
      const property_location = prop?.location || rest.property_location || ''
      return { id: _id.toString(), ...rest, property_title, property_location }
    })
    return res.status(200).json({ data })
  } catch (err) {
    console.error('Dev API bookings error:', err)
    return res.status(200).json({ data: [] })
  }
})

// Users list
app.get('/api/users', async (req, res) => {
  if (!isMongoConfigured()) {
    return res.status(200).json({ data: [] })
  }
  try {
    const db = await getDb()
    const items = await db
      .collection('users')
      .find({})
      .sort({ created_at: -1 })
      .toArray()
    const data = items.map(({ _id, ...rest }) => ({ id: _id?.toString?.() || String(_id), ...rest }))
    return res.status(200).json({ data })
  } catch (err) {
    console.error('Dev API users list error:', err)
    return res.status(200).json({ data: [] })
  }
})

// Booking detail handlers (GET/DELETE)
app.get('/api/bookings/:id', async (req, res) => {
  if (!isMongoConfigured()) {
    return res.status(404).json({ error: 'Not found' })
  }
  const { id } = req.params
  let query
  try {
    const _id = new ObjectId(id)
    query = { _id }
  } catch {
    query = { _id: id }
  }
  try {
    const db = await getDb()
    const doc = await db.collection('bookings').findOne(query)
    if (!doc) return res.status(404).json({ error: 'Not found' })
    const { _id: oid, ...rest } = doc
    return res.status(200).json({ data: { id: oid.toString?.() || String(oid), ...rest } })
  } catch (err) {
    console.error('Dev API booking detail error:', err)
    return res.status(404).json({ error: 'Not found' })
  }
})
app.delete('/api/bookings/:id', async (req, res) => {
  if (!isMongoConfigured()) {
    return res.status(501).json({ error: 'Write operations unavailable: MongoDB not configured' })
  }
  const { id } = req.params
  let query
  try {
    const _id = new ObjectId(id)
    query = { _id }
  } catch {
    query = { _id: id }
  }
  try {
    const db = await getDb()
    const result = await db.collection('bookings').deleteOne(query)
    if (!result.acknowledged) return res.status(400).json({ error: 'Delete failed' })
    return res.status(200).json({ ok: true })
  } catch (err) {
    console.error('Dev API booking delete error:', err)
    return res.status(500).json({ error: 'Unexpected server error' })
  }
})

// Stats: revenue
app.get('/api/stats/revenue', async (req, res) => {
  if (!isMongoConfigured()) {
    const empty = {
      totalRevenue: 0,
      monthlyRevenue: 0,
      yearlyRevenue: 0,
      revenueGrowth: 0,
      avgBookingValue: 0,
      monthlyData: [],
      propertyBreakdown: []
    }
    return res.status(200).json({ data: empty })
  }
  try {
    const db = await getDb()
    const bookings = await db.collection('bookings').find({ status: { $ne: 'cancelled' } }).toArray()
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0)
    const now = new Date()
    const thisMonth = now.getMonth()
    const thisYear = now.getFullYear()
    const monthlyRevenue = bookings.filter(b => {
      const d = new Date(b.created_at || b.check_in || now)
      return d.getMonth() === thisMonth && d.getFullYear() === thisYear
    }).reduce((sum, b) => sum + (b.total_amount || 0), 0)
    const yearlyRevenue = bookings.filter(b => {
      const d = new Date(b.created_at || b.check_in || now)
      return d.getFullYear() === thisYear
    }).reduce((sum, b) => sum + (b.total_amount || 0), 0)
    const avgBookingValue = bookings.length ? totalRevenue / bookings.length : 0
    const monthlyData = Array.from({ length: 12 }, (_, i) => ({ month: new Date(thisYear, i, 1).toLocaleString('default', { month: 'short' }), revenue: 0 }))
    bookings.forEach(b => {
      const d = new Date(b.created_at || b.check_in || now)
      const m = d.getMonth()
      if (monthlyData[m]) monthlyData[m].revenue += (b.total_amount || 0)
    })
    const properties = await db.collection('properties').find({}).toArray()
    const propMap = new Map(properties.map(p => [p.id || p._id?.toString?.(), p]))
    const breakdownMap = new Map()
    bookings.forEach(b => {
      const pid = b.property_id
      const key = pid || 'unknown'
      const prev = breakdownMap.get(key) || 0
      breakdownMap.set(key, prev + (b.total_amount || 0))
    })
    const propertyBreakdown = Array.from(breakdownMap.entries()).map(([key, revenue]) => {
      const prop = propMap.get(key)
      const title = prop?.title || 'Unknown'
      const percentage = totalRevenue ? (revenue / totalRevenue) * 100 : 0
      return { property: title, revenue, percentage: Number(percentage.toFixed(1)) }
    })
    return res.status(200).json({ data: { totalRevenue, monthlyRevenue, yearlyRevenue, revenueGrowth: 0, avgBookingValue, monthlyData, propertyBreakdown } })
  } catch (err) {
    console.error('Dev API stats revenue error:', err)
    return res.status(200).json({ data: { totalRevenue: 0, monthlyRevenue: 0, yearlyRevenue: 0, revenueGrowth: 0, avgBookingValue: 0, monthlyData: [], propertyBreakdown: [] } })
  }
})

// Stats: overview
app.get('/api/stats/overview', async (req, res) => {
  if (!isMongoConfigured()) {
    const empty = {
      totalProperties: 0,
      totalUsers: 0,
      totalBookings: 0,
      totalRevenue: 0,
      averageRating: 0,
      occupancyRate: 0,
      propertiesGrowth: 0,
      usersGrowth: 0,
      bookingsGrowth: 0,
      revenueGrowth: 0
    }
    return res.status(200).json({ data: empty })
  }
  try {
    const db = await getDb()
    const [properties, users, bookings] = await Promise.all([
      db.collection('properties').find({}).toArray(),
      db.collection('users').find({}).toArray(),
      db.collection('bookings').find({}).toArray()
    ])
    const totalProperties = properties.length
    const totalUsers = users.length
    const totalBookings = bookings.length
    const totalRevenue = bookings.reduce((sum, b) => sum + (b.total_amount || 0), 0)
    const averageRating = properties.length ? (properties.reduce((sum, p) => sum + (p.average_rating || 0), 0) / properties.length) : 0
    const occupancyRate = Math.min(100, Math.round((totalBookings / Math.max(totalProperties, 1)) * 100))
    return res.status(200).json({ data: { totalProperties, totalUsers, totalBookings, totalRevenue, averageRating, occupancyRate, propertiesGrowth: 0, usersGrowth: 0, bookingsGrowth: 0, revenueGrowth: 0 } })
  } catch (err) {
    console.error('Dev API stats overview error:', err)
    return res.status(200).json({ data: { totalProperties: 0, totalUsers: 0, totalBookings: 0, totalRevenue: 0, averageRating: 0, occupancyRate: 0, propertiesGrowth: 0, usersGrowth: 0, bookingsGrowth: 0, revenueGrowth: 0 } })
  }
})

app.listen(PORT, '127.0.0.1', () => {
  console.log(`Dev API server running at http://127.0.0.1:${PORT}/`)
})