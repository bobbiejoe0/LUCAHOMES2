import React, { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Home, Users, Calendar, DollarSign, TrendingUp, TrendingDown, Eye, Star } from 'lucide-react'
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts'

interface StatCardProps {
  title: string
  value: string | number
  icon: React.ReactNode
  trend?: {
    value: number
    isPositive: boolean
  }
  gradient: string
}

const StatCard: React.FC<StatCardProps> = ({ title, value, icon, trend, gradient }) => (
  <div className={`${gradient} p-6 rounded-2xl border border-white/20 hover:shadow-lg transition-all duration-200 transform hover:scale-105`}>
    <div className="flex items-center justify-between">
      <div>
        <p className="text-sm font-medium opacity-80">{title}</p>
        <p className="text-3xl font-bold mt-2">{value}</p>
        {trend && (
          <div className={`flex items-center mt-2 text-sm ${trend.isPositive ? 'text-green-600' : 'text-red-600'}`}>
            {trend.isPositive ? <TrendingUp className="w-4 h-4 mr-1" /> : <TrendingDown className="w-4 h-4 mr-1" />}
            {Math.abs(trend.value)}%
          </div>
        )}
      </div>
      <div className="p-3 bg-white/20 rounded-xl backdrop-blur-sm">
        {icon}
      </div>
    </div>
  </div>
)

const Overview: React.FC = () => {
  const navigate = useNavigate()
  const [stats, setStats] = useState({
    totalProperties: 0,
    totalUsers: 0,
    totalBookings: 0,
    totalRevenue: 0,
    revenueGrowth: 0,
    bookingsGrowth: 0,
    usersGrowth: 0,
    propertiesGrowth: 0,
    averageRating: 0,
    occupancyRate: 0,
    monthlyRevenue: [] as { month: string; total: number }[]
  })
  const [loading, setLoading] = useState(true)
  const [recentActivities, setRecentActivities] = useState<any[]>([])

  useEffect(() => {
    fetchOverviewData()
  }, [])

  const fetchOverviewData = async () => {
    try {
      setLoading(true)
      // Fetch overview stats from backend
      const res = await fetch('/api/stats/overview')
      const ct = res.headers.get('content-type') || ''
      if (!res.ok || !ct.includes('application/json')) {
        const text = await res.text().catch(() => '')
        throw new Error(`Unexpected response (${res.status}): ${text.slice(0, 180)}`)
      }
      const json = await res.json()
      const data = json && typeof json === 'object' && 'data' in json ? (json as any).data : json

      // Fetch revenue stats from backend
      const revenueRes = await fetch('/api/stats/revenue')
      const revenueCt = revenueRes.headers.get('content-type') || ''
      if (!revenueRes.ok || !revenueCt.includes('application/json')) {
        const text = await revenueRes.text().catch(() => '')
        console.warn('Unexpected revenue response:', revenueRes.status, text.slice(0, 180))
      }
      const revenueJson = revenueCt.includes('application/json')
        ? await revenueRes.json()
        : { data: {} }
      const revenueData = revenueJson && typeof revenueJson === 'object' && 'data' in revenueJson ? (revenueJson as any).data : revenueJson

      setStats({
        totalProperties: (data as any).totalProperties || 0,
        totalUsers: (data as any).totalUsers || 0,
        totalBookings: (data as any).totalBookings || 0,
        totalRevenue: revenueData.totalRevenue || 0,
        revenueGrowth: revenueData.revenueGrowth || 0,
        bookingsGrowth: (data as any).bookingsGrowth || 0,
        usersGrowth: (data as any).usersGrowth || 0,
        propertiesGrowth: (data as any).propertiesGrowth || 0,
        averageRating: (data as any).averageRating || 0,
        occupancyRate: (data as any).occupancyRate || 0,
        monthlyRevenue: revenueData.monthlyRevenue || []
      })

      // Fetch recent bookings for activities
      const bookingsRes = await fetch('/api/bookings?limit=5')
      const bookingsCt = bookingsRes.headers.get('content-type') || ''
      if (!bookingsRes.ok || !bookingsCt.includes('application/json')) {
        const text = await bookingsRes.text().catch(() => '')
        console.warn('Unexpected bookings response:', bookingsRes.status, text.slice(0, 180))
      }
      const bookingsJson = bookingsCt.includes('application/json')
        ? await bookingsRes.json()
        : { data: [] }
      const recent = Array.isArray(bookingsJson.data) ? bookingsJson.data.slice(0, 5) : []

      setRecentActivities([
        ...recent.map((booking: any) => ({
          id: booking.id,
          type: 'booking',
          message: `New booking for ${booking.property_title || 'property'}`,
          time: new Date(booking.created_at).toLocaleString(),
          icon: Calendar
        })),
      ])

    } catch (error) {
      console.error('Error fetching overview data:', error)
      // Keep UI functional with safe defaults
      setStats({
        totalProperties: 0,
        totalUsers: 0,
        totalBookings: 0,
        totalRevenue: 0,
        revenueGrowth: 0,
        bookingsGrowth: 0,
        usersGrowth: 0,
        propertiesGrowth: 0,
        averageRating: 0,
        occupancyRate: 0,
        monthlyRevenue: []
      })
      setRecentActivities([])
    } finally {
      setLoading(false)
    }
  }

  const formatCurrency = (amount: number) => {
    return `₦${(amount || 0).toLocaleString()}`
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
      <div>
        <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
          Dashboard Overview
        </h1>
        <p className="text-gray-600 mt-2 text-lg">Welcome back! Here's what's happening with your properties.</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-6">
        <StatCard
          title="Total Properties"
          value={stats.totalProperties}
          icon={<Home className="w-6 h-6 text-blue-600" />}
          trend={{ value: stats.propertiesGrowth, isPositive: stats.propertiesGrowth >= 0 }}
          gradient="bg-gradient-to-br from-blue-50 to-blue-100 text-blue-900"
        />
        <StatCard
          title="Total Users"
          value={stats.totalUsers}
          icon={<Users className="w-6 h-6 text-green-600" />}
          trend={{ value: stats.usersGrowth, isPositive: stats.usersGrowth >= 0 }}
          gradient="bg-gradient-to-br from-green-50 to-green-100 text-green-900"
        />
        <StatCard
          title="Total Bookings"
          value={stats.totalBookings}
          icon={<Calendar className="w-6 h-6 text-purple-600" />}
          trend={{ value: stats.bookingsGrowth, isPositive: stats.bookingsGrowth >= 0 }}
          gradient="bg-gradient-to-br from-purple-50 to-purple-100 text-purple-900"
        />
        <StatCard
          title="Revenue"
          value={formatCurrency(stats.totalRevenue)}
          icon={<DollarSign className="w-6 h-6 text-yellow-600" />}
          trend={{ value: stats.revenueGrowth, isPositive: stats.revenueGrowth >= 0 }}
          gradient="bg-gradient-to-br from-yellow-50 to-yellow-100 text-yellow-900"
        />
        <StatCard
          title="Avg Rating"
          value={stats.averageRating.toFixed(1)}
          icon={<Star className="w-6 h-6 text-orange-600" />}
          gradient="bg-gradient-to-br from-orange-50 to-orange-100 text-orange-900"
        />
        <StatCard
          title="Occupancy Rate"
          value={`${stats.occupancyRate}%`}
          icon={<TrendingUp className="w-6 h-6 text-indigo-600" />}
          gradient="bg-gradient-to-br from-indigo-50 to-indigo-100 text-indigo-900"
        />
      </div>

      {/* Charts and Activities */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Revenue Chart */}
        <div className="lg:col-span-2 bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Revenue Trends</h3>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={stats.monthlyRevenue}>
              <CartesianGrid strokeDasharray="3 3" strokeOpacity={0.5} />
              <XAxis dataKey="month" stroke="#888888" tickLine={false} axisLine={false} />
              <YAxis stroke="#888888" tickLine={false} axisLine={false} tickFormatter={(value) => `₦${value.toLocaleString()}`} />
              <Tooltip formatter={(value: number) => formatCurrency(value)} />
              <Line type="monotone" dataKey="total" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} activeDot={{ r: 6 }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Recent Activities */}
        <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
          <h3 className="text-xl font-bold text-gray-900 mb-6">Recent Activities</h3>
          <div className="space-y-4">
            {recentActivities.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-xl hover:bg-gray-50/80 transition-colors duration-200">
                <div className="p-2 bg-gradient-to-r from-blue-500 to-purple-600 rounded-lg">
                  <activity.icon className="w-4 h-4 text-white" />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-gray-900">{activity.message}</p>
                  <p className="text-xs text-gray-500">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
          <button className="w-full mt-4 text-sm text-blue-600 hover:text-blue-700 font-medium py-2 px-4 rounded-lg hover:bg-blue-50 transition-colors duration-200">
            View All Activities
          </button>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="bg-white/80 backdrop-blur-sm rounded-2xl p-6 border border-white/20 shadow-lg">
        <h3 className="text-xl font-bold text-gray-900 mb-6">Quick Actions</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
          <button
            onClick={() => navigate('/properties?new=1')}
            className="p-4 bg-gradient-to-r from-blue-500 to-blue-600 text-white rounded-xl hover:from-blue-600 hover:to-blue-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Home className="w-6 h-6 mx-auto mb-2" />
            <span className="text-sm font-medium">Add Property</span>
          </button>
          <button
            onClick={() => navigate('/users')}
            className="p-4 bg-gradient-to-r from-green-500 to-green-600 text-white rounded-xl hover:from-green-600 hover:to-green-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Users className="w-6 h-6 mx-auto mb-2" />
            <span className="text-sm font-medium">Manage Users</span>
          </button>
          <button
            onClick={() => navigate('/bookings')}
            className="p-4 bg-gradient-to-r from-purple-500 to-purple-600 text-white rounded-xl hover:from-purple-600 hover:to-purple-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Calendar className="w-6 h-6 mx-auto mb-2" />
            <span className="text-sm font-medium">View Bookings</span>
          </button>
          <button
            onClick={() => navigate('/revenue')}
            className="p-4 bg-gradient-to-r from-yellow-500 to-yellow-600 text-white rounded-xl hover:from-yellow-600 hover:to-yellow-700 transition-all duration-200 transform hover:scale-105 shadow-lg"
          >
            <Eye className="w-6 h-6 mx-auto mb-2" />
            <span className="text-sm font-medium">Analytics</span>
          </button>
        </div>
      </div>
    </div>
  )
}

export default Overview