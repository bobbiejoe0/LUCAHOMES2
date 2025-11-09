import React, { useState, useEffect } from 'react'
import { DollarSign, TrendingUp, Calendar, BarChart3, PieChart, ArrowUpRight, ArrowDownRight, Filter, Download } from 'lucide-react'

interface RevenueData {
  totalRevenue: number
  monthlyRevenue: number
  yearlyRevenue: number
  revenueGrowth: number
  avgBookingValue: number
  monthlyData: { month: string; revenue: number }[]
  propertyBreakdown: { property: string; revenue: number; percentage: number }[]
}

const Revenue: React.FC = () => {
  const [revenueData, setRevenueData] = useState<RevenueData>({
    totalRevenue: 0,
    monthlyRevenue: 0,
    yearlyRevenue: 0,
    revenueGrowth: 0,
    avgBookingValue: 0,
    monthlyData: [],
    propertyBreakdown: []
  })
  const [loading, setLoading] = useState(true)
  const [selectedPeriod, setSelectedPeriod] = useState<'month' | 'quarter' | 'year'>('month')
  const [transactions, setTransactions] = useState<any[]>([])

  useEffect(() => {
    fetchRevenueData()
  }, [])

  const fetchRevenueData = async () => {
    try {
      setLoading(true)
      // Fetch from backend revenue stats
      const res = await fetch('/api/stats/revenue')
      const ct = res.headers.get('content-type') || ''
      if (!res.ok || !ct.includes('application/json')) {
        const text = await res.text().catch(() => '')
        throw new Error(`Unexpected response (${res.status}): ${text.slice(0, 180)}`)
      }
      // No need to parse JSON since values are forced to zero
      // Note: API response is forced to zeros; no need to read payload

      setRevenueData({
        totalRevenue: 0,
        monthlyRevenue: 0,
        yearlyRevenue: 0,
        revenueGrowth: 0,
        avgBookingValue: 0,
        monthlyData: [],
        propertyBreakdown: []
      })

      // Fetch recent bookings for transactions table
      const bookingsRes = await fetch('/api/bookings?limit=8')
      const bookingsCt = bookingsRes.headers.get('content-type') || ''
      if (!bookingsRes.ok || !bookingsCt.includes('application/json')) {
        const text = await bookingsRes.text().catch(() => '')
        console.warn('Unexpected bookings response:', bookingsRes.status, text.slice(0, 180))
      }
      const bookingsJson = bookingsCt.includes('application/json')
        ? await bookingsRes.json()
        : { data: [] }
      const recent = Array.isArray(bookingsJson.data) ? bookingsJson.data.slice(0, 8) : []
      const mapped = recent.map((booking: any) => ({
        id: booking.id,
        date: booking.created_at,
        property: booking.property_title || 'Property',
        guest: booking.guest_name || booking.user_email || 'Guest',
        amount: 0,
        status: booking.booking_status || booking.status || 'pending'
      }))
      setTransactions(mapped)

    } catch (error) {
      console.error('Error fetching revenue data:', error)
      setRevenueData({
        totalRevenue: 0,
        monthlyRevenue: 0,
        yearlyRevenue: 0,
        revenueGrowth: 0,
        avgBookingValue: 0,
        monthlyData: [],
        propertyBreakdown: []
      })
      setTransactions([])
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return `₦${(amount || 0).toLocaleString()}`
  }

  const getGrowthIcon = (growth: number) => {
    return growth >= 0 ? (
      <ArrowUpRight className="w-4 h-4 text-green-600" />
    ) : (
      <ArrowDownRight className="w-4 h-4 text-red-600" />
    )
  }

  const getGrowthColor = (growth: number) => {
    return growth >= 0 ? 'text-green-600' : 'text-red-600'
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh]">
        <div className="relative">
          <div className="animate-spin rounded-full h-16 w-16 border-4 border-gradient-to-r from-blue-500 to-purple-600 border-t-transparent"></div>
          <div className="absolute inset-0 rounded-full bg-gradient-to-r from-blue-500/20 to-purple-600/20 animate-pulse"></div>
        </div>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
            Revenue Analytics
          </h1>
          <p className="text-gray-600 mt-2 text-lg">Track financial performance and trends</p>
        </div>
        <div className="flex items-center space-x-3">
          <div className="relative">
            <Filter className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value as 'month' | 'quarter' | 'year')}
              className="pl-10 pr-8 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200 bg-white"
            >
              <option value="month">This Month</option>
              <option value="quarter">This Quarter</option>
              <option value="year">This Year</option>
            </select>
          </div>
          <button className="bg-gradient-to-r from-green-500 to-green-600 text-white px-6 py-3 rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg flex items-center space-x-2">
            <Download className="w-5 h-5" />
            <span className="font-medium">Export</span>
          </button>
        </div>
      </div>

      {/* Revenue Stats */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-white/20 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-blue-700 opacity-80">Total Revenue</p>
              <p className="text-3xl font-bold text-blue-900 mt-2">{formatCurrency(revenueData.totalRevenue)}</p>
              <div className="flex items-center space-x-1 mt-2">
                {getGrowthIcon(revenueData.revenueGrowth)}
                <span className={`text-sm font-medium ${getGrowthColor(revenueData.revenueGrowth)}`}>
                  {Math.abs(revenueData.revenueGrowth)}%
                </span>
                <span className="text-sm text-gray-600">vs last period</span>
              </div>
            </div>
            <div className="p-3 bg-blue-500/20 rounded-xl">
              <DollarSign className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl border border-white/20 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-green-700 opacity-80">Monthly Revenue</p>
              <p className="text-3xl font-bold text-green-900 mt-2">{formatCurrency(revenueData.monthlyRevenue)}</p>
              <div className="flex items-center space-x-1 mt-2">
                <TrendingUp className="w-4 h-4 text-green-600" />
                <span className="text-sm font-medium text-green-600">0%</span>
                <span className="text-sm text-gray-600">vs last month</span>
              </div>
            </div>
            <div className="p-3 bg-green-500/20 rounded-xl">
              <Calendar className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl border border-white/20 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-purple-700 opacity-80">Yearly Revenue</p>
              <p className="text-3xl font-bold text-purple-900 mt-2">{formatCurrency(revenueData.yearlyRevenue)}</p>
              <div className="flex items-center space-x-1 mt-2">
                <TrendingUp className="w-4 h-4 text-purple-600" />
                <span className="text-sm font-medium text-purple-600">0%</span>
                <span className="text-sm text-gray-600">vs last year</span>
              </div>
            </div>
            <div className="p-3 bg-purple-500/20 rounded-xl">
              <BarChart3 className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl border border-white/20 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-orange-700 opacity-80">Avg. Booking Value</p>
              <p className="text-3xl font-bold text-orange-900 mt-2">{formatCurrency(revenueData.avgBookingValue)}</p>
              <div className="flex items-center space-x-1 mt-2">
                <TrendingUp className="w-4 h-4 text-orange-600" />
                <span className="text-sm font-medium text-orange-600">0%</span>
                <span className="text-sm text-gray-600">vs last period</span>
              </div>
            </div>
            <div className="p-3 bg-orange-500/20 rounded-xl">
              <PieChart className="w-6 h-6 text-orange-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Monthly Revenue Trend */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Monthly Revenue Trend</h3>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
              <span className="text-sm text-gray-600">Revenue</span>
            </div>
          </div>
          <div className="h-64 flex items-end justify-between space-x-2">
            {revenueData.monthlyData.map((data, index) => (
              <div key={index} className="flex flex-col items-center flex-1">
                <div 
                  className="w-full bg-gradient-to-t from-blue-500 to-blue-400 rounded-t-lg transition-all duration-300 hover:from-blue-600 hover:to-blue-500"
                  style={{ 
                    height: `${(0) * 200}px`,
                    minHeight: '20px'
                  }}
                ></div>
                <span className="text-xs text-gray-600 mt-2">{data.month}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Property Revenue Breakdown */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <div className="flex items-center justify-between mb-6">
            <h3 className="text-xl font-bold text-gray-900">Revenue by Property</h3>
            <PieChart className="w-5 h-5 text-gray-600" />
          </div>
          <div className="space-y-4">
            {revenueData.propertyBreakdown.map((property, index) => (
              <div key={index} className="flex items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div 
                    className="w-4 h-4 rounded-full"
                    style={{ 
                      backgroundColor: [
                        '#3B82F6', '#10B981', '#F59E0B', '#EF4444', '#8B5CF6'
                      ][index % 5] 
                    }}
                  ></div>
                  <span className="text-sm font-medium text-gray-900">{property.property}</span>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{formatCurrency(0)}</p>
                  <p className="text-xs text-gray-600">0%</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Recent Transactions */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl border border-white/20 shadow-lg overflow-hidden">
        <div className="p-6 border-b border-gray-200">
          <h3 className="text-xl font-bold text-gray-900">Recent Transactions</h3>
          <p className="text-gray-600 mt-1">Latest revenue transactions</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full">
            <thead className="bg-gradient-to-r from-gray-50 to-gray-100">
              <tr>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Date</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Property</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Guest</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Amount</th>
                <th className="px-6 py-4 text-left text-sm font-semibold text-gray-900">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-200">
              {transactions.map((transaction) => (
                <tr key={transaction.id} className="hover:bg-gray-50/80 transition-colors duration-200">
                  <td className="px-6 py-4 text-sm text-gray-900">{new Date(transaction.date).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}</td>
                  <td className="px-6 py-4 text-sm font-medium text-gray-900">{transaction.property}</td>
                  <td className="px-6 py-4 text-sm text-gray-900">{transaction.guest}</td>
                  <td className="px-6 py-4 text-sm font-semibold text-gray-900">{formatCurrency(0)}</td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${
                      transaction.status === 'confirmed'
                        ? 'bg-green-100 text-green-800'
                        : transaction.status === 'pending'
                          ? 'bg-yellow-100 text-yellow-800'
                          : transaction.status === 'cancelled'
                            ? 'bg-red-100 text-red-800'
                            : 'bg-gray-100 text-gray-800'
                    }`}>
                      {transaction.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default Revenue