import type { VercelRequest, VercelResponse } from '@vercel/node'
import { getDb, isMongoConfigured } from '../../../lib/mongo.js'

interface RevenueResponse {
  totalRevenue: number
  monthlyRevenue: number
  yearlyRevenue: number
  revenueGrowth: number
  avgBookingValue: number
  monthlyData: { month: string; revenue: number }[]
  propertyBreakdown: { property: string; revenue: number; percentage: number }[]
}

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

  if (!isMongoConfigured()) {
    const empty: RevenueResponse = {
      totalRevenue: 0,
      monthlyRevenue: 0,
      yearlyRevenue: 0,
      revenueGrowth: 0,
      avgBookingValue: 0,
      monthlyData: [],
      propertyBreakdown: []
    }
    return res.status(200).json(empty)
  }

  try {
    const db = await getDb()
    const bookings = await db.collection('bookings').find({ booking_status: 'confirmed' }).toArray()

    const totalRevenue = bookings.reduce((sum, b: any) => sum + (Number(b.total_amount) || 0), 0)
    const avgBookingValue = bookings.length === 0 ? 0 : Math.round(totalRevenue / bookings.length)

    const now = new Date()
    const currentYear = now.getFullYear()
    const monthlyTotals = new Array(12).fill(0)

    bookings.forEach((b: any) => {
      const d = new Date(b.created_at || b.check_in_date)
      if (d.getFullYear() === currentYear) {
        const m = d.getMonth()
        monthlyTotals[m] += Number(b.total_amount) || 0
      }
    })

    const monthlyData = monthlyTotals.map((rev, idx) => ({
      month: new Date(currentYear, idx, 1).toLocaleString('default', { month: 'short' }),
      revenue: Math.round(rev)
    }))

    const monthlyRevenue = Math.round(monthlyTotals[now.getMonth()])
    const yearlyRevenue = Math.round(monthlyTotals.reduce((a, b) => a + b, 0))

    const prevMonthIdx = (now.getMonth() - 1 + 12) % 12
    const prevMonthRev = monthlyTotals[prevMonthIdx]
    const revenueGrowth = prevMonthRev === 0 ? 0 : Math.round(((monthlyRevenue - prevMonthRev) / prevMonthRev) * 100)

    const propertyMap = new Map<string, number>()
    for (const b of bookings) {
      const propId = (b.property_id?.toString?.() || b.property_id || 'unknown') as string
      const amount = Number(b.total_amount) || 0
      propertyMap.set(propId, (propertyMap.get(propId) || 0) + amount)
    }
    const breakdownArr = Array.from(propertyMap.entries()).map(([propId, revenue]) => ({ propId, revenue }))
    breakdownArr.sort((a, b) => b.revenue - a.revenue)
    const propertyBreakdown = breakdownArr.map(({ propId, revenue }) => ({
      property: propId,
      revenue: Math.round(revenue),
      percentage: totalRevenue === 0 ? 0 : Math.round((revenue / totalRevenue) * 100)
    }))

    const result: RevenueResponse = {
      totalRevenue: Math.round(totalRevenue),
      monthlyRevenue,
      yearlyRevenue,
      revenueGrowth,
      avgBookingValue,
      monthlyData,
      propertyBreakdown
    }
    return res.status(200).json(result)
  } catch (err: any) {
    console.error('[api/stats/revenue] error:', err?.message, err?.stack)
    const empty: RevenueResponse = {
      totalRevenue: 0,
      monthlyRevenue: 0,
      yearlyRevenue: 0,
      revenueGrowth: 0,
      avgBookingValue: 0,
      monthlyData: [],
      propertyBreakdown: []
    }
    return res.status(200).json(empty)
  }
}