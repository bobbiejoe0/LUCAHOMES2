import React, { useState, useEffect } from 'react'
import { useLocation } from 'react-router-dom'
import { Plus, Search, Edit, Trash2, Eye, Star, MapPin, Users, Home, DollarSign } from 'lucide-react'
// Supabase client no longer used directly here; data comes via serverless API
import { Property } from '../types'
import PropertyForm from './PropertyForm'
import PropertyDetails from './PropertyDetails'
import ReviewManager from './ReviewManager'
import toast from 'react-hot-toast'

const AdminDashboard: React.FC = () => {
  const location = useLocation()
  const [properties, setProperties] = useState<Property[]>([])
  const [filteredProperties, setFilteredProperties] = useState<Property[]>([])
  const [loading, setLoading] = useState(true)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [sectionFilter, setSectionFilter] = useState<string>('all')
  const [showPropertyForm, setShowPropertyForm] = useState(false)
  const [showPropertyDetails, setShowPropertyDetails] = useState(false)
  const [showReviewManager, setShowReviewManager] = useState(false)
  const [selectedProperty, setSelectedProperty] = useState<Property | null>(null)
  const [editingProperty, setEditingProperty] = useState<Property | null>(null)
  const [stats, setStats] = useState({
    totalProperties: 0,
    availableProperties: 0,
    bookedProperties: 0,
    totalRevenue: 0,
    averageRating: 0
  })

  useEffect(() => {
    fetchProperties()
  }, [])

  // Open the add property form when routed with ?new=1 or ?new=true
  useEffect(() => {
    try {
      const params = new URLSearchParams(location.search)
      const newParam = params.get('new')
      if (newParam === '1' || newParam === 'true') {
        setShowPropertyForm(true)
      }
    } catch (e) {
      // ignore
    }
  }, [location.search])

  useEffect(() => {
    filterProperties()
  }, [properties, searchTerm, statusFilter, sectionFilter])

  useEffect(() => {
    calculateStats()
  }, [properties])

  const fetchProperties = async () => {
    try {
      setLoading(true)
      const resp = await fetch('/api/properties')
      const ct = resp.headers.get('content-type') || ''
      let json: any = {}
      if (ct.includes('application/json')) {
        json = await resp.json().catch(() => ({}))
      } else {
        const text = await resp.text().catch(() => '')
        throw new Error(`Unexpected response (${resp.status}): ${text.slice(0, 180)}`)
      }
      if (!resp.ok) {
        throw new Error(json?.error || `Fetch failed with status ${resp.status}`)
      }

      const propertiesNormalized: Property[] = (json.data || []).map((p: any) => {
        // Normalize images from different possible fields
        let images: string[] = []
        if (Array.isArray(p.images)) {
          images = p.images
        } else if (Array.isArray(p.image_urls)) {
          images = p.image_urls
        } else if (typeof p.image_url === 'string' && p.image_url) {
          images = [p.image_url]
        } else if (typeof p.images === 'string' && p.images) {
          images = p.images.split(',').map((s: string) => s.trim()).filter(Boolean)
        }

        // Normalize price from possible fields (night/day/full)
        const price: number = (
          typeof p.price === 'number' && !Number.isNaN(p.price)
            ? p.price
            : (typeof p.price_per_night === 'number' && !Number.isNaN(p.price_per_night)
                ? p.price_per_night
                : (typeof p.full_price === 'number' && !Number.isNaN(p.full_price)
                    ? p.full_price
                    : (typeof p.rent_price_per_day === 'number' && !Number.isNaN(p.rent_price_per_day)
                        ? p.rent_price_per_day
                        : 0))))

        const status: 'available' | 'booked' | 'maintenance' = p.status || 'available'

        const average_rating: number = (typeof p.average_rating === 'number' ? p.average_rating
          : (typeof p.rating === 'number' ? p.rating : 0))
        const total_reviews: number = typeof p.total_reviews === 'number' ? p.total_reviews : 0

        return {
          ...p,
          images,
          price,
          status,
          average_rating,
          total_reviews,
          reviews: Array.isArray(p.reviews) ? p.reviews : []
        } as Property
      })

      setProperties(propertiesNormalized)
    } catch (error) {
      console.error('Error fetching properties:', error)
      toast.error('Failed to fetch properties')
    } finally {
      setLoading(false)
    }
  }

  const filterProperties = () => {
    let filtered = properties

    if (searchTerm) {
      const q = searchTerm.toLowerCase()
      filtered = filtered.filter(property => {
        const title = (property.title ?? '').toLowerCase()
        const location = (property.location ?? '').toLowerCase()
        const type = (property.property_type ?? '').toLowerCase()
        return title.includes(q) || location.includes(q) || type.includes(q)
      })
    }

    if (statusFilter !== 'all') {
      filtered = filtered.filter(property => property.status === statusFilter)
    }

    if (sectionFilter !== 'all') {
      filtered = filtered.filter(property => (property.section || 'property') === sectionFilter)
    }

    setFilteredProperties(filtered)
  }

  const calculateStats = () => {
    const totalProperties = properties.length
    const availableProperties = properties.filter(p => p.status === 'available').length
    const bookedProperties = properties.filter(p => p.status === 'booked').length
  const totalRevenue = 0
    const averageRating = properties.length > 0 
      ? properties.reduce((sum, p) => sum + (p.average_rating || 0), 0) / properties.length 
      : 0

    setStats({
      totalProperties,
      availableProperties,
      bookedProperties,
      totalRevenue,
      averageRating
    })
  }

  const handleDeleteProperty = async (propertyId: string) => {
    if (!confirm('Are you sure you want to delete this property?')) return

    try {
      // Call serverless API with service role to perform delete
      const resp = await fetch(`/api/properties/${propertyId}`, { method: 'DELETE' })
      const body = await resp.json().catch(() => ({}))
      if (!resp.ok) {
        throw new Error(body?.error || `Delete failed with status ${resp.status}`)
      }

      toast.success('Property deleted successfully')
      fetchProperties()
    } catch (error) {
      console.error('Error deleting property:', error)
      const message = (error as any)?.message || 'Failed to delete property'
      toast.error(message)
    }
  }

  const handleEditProperty = (property: Property) => {
    setEditingProperty(property)
    setShowPropertyForm(true)
  }

  const handleViewProperty = (property: Property) => {
    setSelectedProperty(property)
    setShowPropertyDetails(true)
  }

  const handleManageReviews = (property: Property) => {
    setSelectedProperty(property)
    setShowReviewManager(true)
  }

  // Card actions modal state
  const [showCardActions, setShowCardActions] = useState(false)
  const [actionsProperty, setActionsProperty] = useState<Property | null>(null)

  const openCardActions = (property: Property) => {
    setActionsProperty(property)
    setShowCardActions(true)
  }

  const closeCardActions = () => {
    setShowCardActions(false)
    setActionsProperty(null)
  }

  const handleFormClose = () => {
    setShowPropertyForm(false)
    setEditingProperty(null)
    fetchProperties()
  }

  const handleDetailsClose = () => {
    setShowPropertyDetails(false)
    setSelectedProperty(null)
  }

  const handleReviewsClose = () => {
    setShowReviewManager(false)
    setSelectedProperty(null)
    fetchProperties()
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
      {/* Header Section */}
      <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between">
        <div>
          <h1 className="text-4xl font-bold bg-gradient-to-r from-gray-900 via-blue-800 to-purple-800 bg-clip-text text-transparent">
            Properties Management
          </h1>
          <p className="text-gray-600 mt-2 text-lg">Manage your property portfolio with ease</p>
        </div>
        <button
          onClick={() => setShowPropertyForm(true)}
          className="mt-4 lg:mt-0 bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-3 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200 flex items-center gap-3"
        >
          <Plus className="w-5 h-5" />
          Add New Property
        </button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
        <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 rounded-2xl border border-blue-200/50 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-r from-blue-500 to-blue-600 rounded-xl shadow-lg">
              <Home className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-blue-700">Total Properties</p>
              <p className="text-3xl font-bold text-blue-900">{stats.totalProperties}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 rounded-2xl border border-green-200/50 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-r from-green-500 to-green-600 rounded-xl shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-green-700">Available</p>
              <p className="text-3xl font-bold text-green-900">{stats.availableProperties}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 rounded-2xl border border-orange-200/50 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-r from-orange-500 to-orange-600 rounded-xl shadow-lg">
              <Users className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-orange-700">Booked</p>
              <p className="text-3xl font-bold text-orange-900">{stats.bookedProperties}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 rounded-2xl border border-purple-200/50 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-r from-purple-500 to-purple-600 rounded-xl shadow-lg">
              <DollarSign className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-purple-700">Revenue</p>
              <p className="text-3xl font-bold text-purple-900">₦{stats.totalRevenue.toLocaleString()}</p>
            </div>
          </div>
        </div>

        <div className="bg-gradient-to-br from-yellow-50 to-yellow-100 p-6 rounded-2xl border border-yellow-200/50 hover:shadow-lg transition-all duration-200">
          <div className="flex items-center">
            <div className="p-3 bg-gradient-to-r from-yellow-500 to-yellow-600 rounded-xl shadow-lg">
              <Star className="w-6 h-6 text-white" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-yellow-700">Avg Rating</p>
              <p className="text-3xl font-bold text-yellow-900">{stats.averageRating.toFixed(1)}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search and Filter Section */}
      <div className="bg-white/70 backdrop-blur-sm p-6 rounded-2xl border border-white/20 shadow-lg">
        <div className="flex flex-col lg:flex-row gap-4">
          <div className="flex-1 relative">
            <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 w-5 h-5" />
            <input
              type="text"
              placeholder="Search properties by title, location, or type..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && (e.preventDefault(), filterProperties())}
              className="w-full pl-12 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm transition-all duration-200"
            />
          </div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm min-w-[150px] transition-all duration-200"
          >
            <option value="all">All Status</option>
            <option value="available">Available</option>
            <option value="booked">Booked</option>
            <option value="maintenance">Maintenance</option>
          </select>
          <select
            value={sectionFilter}
            onChange={(e) => setSectionFilter(e.target.value)}
            className="px-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white/80 backdrop-blur-sm min-w-[150px] transition-all duration-200"
          >
            <option value="all">All Sections</option>
            <option value="property">Property</option>
            <option value="car">Car</option>
            <option value="land">Land</option>
            <option value="commercial">Commercial</option>
          </select>
        </div>
      </div>

      {/* Properties Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredProperties.map((property) => (
          <div
            key={property.id}
            className="group bg-white/80 backdrop-blur-sm rounded-2xl shadow-lg hover:shadow-2xl border border-white/20 overflow-hidden transform hover:scale-105 transition-all duration-300 cursor-pointer"
            onClick={() => openCardActions(property)}
          >
            <div className="relative">
              {(() => {
                const safeSrc = property.images && property.images.length > 0 ? property.images[0] : null
                const finalSrc = safeSrc && (safeSrc.startsWith('http') || safeSrc.startsWith('/')) ? safeSrc : (safeSrc ? `/${safeSrc}` : null)
                if (finalSrc) {
                  return (
                    <img
                      src={finalSrc}
                      alt={property.title}
                      className="w-full h-48 object-cover group-hover:scale-110 transition-transform duration-300"
                    />
                  )
                }
                return (
                  <div className="w-full h-48 bg-gradient-to-br from-gray-200 to-gray-300" />
                )
              })()}
              <div className="absolute top-4 right-4">
                <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                  property.status === 'available' 
                    ? 'bg-green-100 text-green-800 border border-green-200' 
                    : property.status === 'booked'
                    ? 'bg-orange-100 text-orange-800 border border-orange-200'
                    : 'bg-red-100 text-red-800 border border-red-200'
                }`}>
                  {property.status}
                </span>
              </div>
            </div>

            <div className="p-6">
              <div className="mb-4">
                <h3 className="text-xl font-bold text-gray-900 truncate group-hover:text-blue-600 transition-colors duration-200">
                  {property.title}
                </h3>
                <div className="flex items-center text-gray-600 text-sm mt-1">
                  <MapPin className="w-4 h-4 mr-1 text-blue-500" />
                  {property.location}
                </div>
              </div>

              <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                <span className="bg-gray-100 px-3 py-1 rounded-full">{property.bedrooms} bed • {property.bathrooms} bath</span>
                <span className="font-bold text-xl text-blue-600">
                  ₦{(property.price || 0).toLocaleString()}/
                  {property.display_price_label === 'day' ? 'day' : property.display_price_label === 'full' ? 'full' : 'night'}
                </span>
              </div>

              {property.average_rating > 0 && (
                <div className="flex items-center mb-4">
                  <Star className="w-4 h-4 text-yellow-400 fill-current" />
                  <span className="ml-1 text-sm text-gray-600 font-medium">
                    {property.average_rating.toFixed(1)} ({property.total_reviews} reviews)
                  </span>
                </div>
              )}

              <div className="flex items-center justify-between pt-4 border-t border-gray-100">
                <div className="flex space-x-2">
                  <button
                    onClick={(e) => { e.stopPropagation(); handleViewProperty(property) }}
                    className="p-2 text-gray-600 hover:text-blue-600 hover:bg-blue-50 rounded-lg transition-all duration-200 transform hover:scale-110"
                    title="View Details"
                  >
                    <Eye className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleEditProperty(property) }}
                    className="p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-lg transition-all duration-200 transform hover:scale-110"
                    title="Edit Property"
                  >
                    <Edit className="w-4 h-4" />
                  </button>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleManageReviews(property) }}
                    className="p-2 text-gray-600 hover:text-yellow-600 hover:bg-yellow-50 rounded-lg transition-all duration-200 transform hover:scale-110"
                    title="Manage Reviews"
                  >
                    <Star className="w-4 h-4" />
                  </button>
                </div>
                <button
                  onClick={(e) => { e.stopPropagation(); handleDeleteProperty(property.id) }}
                  className="p-2 text-gray-600 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all duration-200 transform hover:scale-110"
                  title="Delete Property"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredProperties.length === 0 && (
        <div className="text-center py-16">
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-3xl p-12 border border-gray-200">
            <Home className="w-20 h-20 text-gray-400 mx-auto mb-6" />
            <h3 className="text-2xl font-bold text-gray-900 mb-4">No properties found</h3>
            <p className="text-gray-600 mb-8 text-lg">Get started by adding your first property to the system.</p>
            <button
              onClick={() => setShowPropertyForm(true)}
              className="bg-gradient-to-r from-blue-500 to-purple-600 hover:from-blue-600 hover:to-purple-700 text-white px-8 py-4 rounded-xl font-semibold shadow-lg hover:shadow-xl transform hover:scale-105 transition-all duration-200"
            >
              Add Your First Property
            </button>
          </div>
        </div>
      )}

      {/* Modals */}
      {showPropertyForm && (
        <PropertyForm
          property={editingProperty}
          onClose={handleFormClose}
        />
      )}

      {showPropertyDetails && selectedProperty && (
        <PropertyDetails
          property={selectedProperty}
          onClose={handleDetailsClose}
        />
      )}

      {showReviewManager && selectedProperty && (
        <ReviewManager
            propertyId={selectedProperty.id}
            propertyTitle={selectedProperty.title}
            onClose={handleReviewsClose}
          />
      )}

      {/* Card Actions Modal */}
      {showCardActions && actionsProperty && (
        <div className="fixed inset-0 z-50 flex items-center justify-center">
          <div className="absolute inset-0 bg-black/40" onClick={closeCardActions} />
          <div className="relative z-10 bg-white rounded-2xl shadow-xl w-[90%] max-w-sm p-6">
            <div className="mb-4">
              <h3 className="text-lg font-semibold text-gray-900">Actions</h3>
              <p className="text-sm text-gray-600 truncate">{actionsProperty.title}</p>
            </div>
            <div className="space-y-3">
              <button
                className="w-full flex items-center gap-2 px-4 py-2 bg-blue-50 hover:bg-blue-100 text-blue-700 rounded-lg transition"
                onClick={() => { handleViewProperty(actionsProperty); closeCardActions() }}
              >
                <Eye className="w-4 h-4" /> View Details
              </button>
              <button
                className="w-full flex items-center gap-2 px-4 py-2 bg-green-50 hover:bg-green-100 text-green-700 rounded-lg transition"
                onClick={() => { handleEditProperty(actionsProperty); closeCardActions() }}
              >
                <Edit className="w-4 h-4" /> Edit Property
              </button>
              <button
                className="w-full flex items-center gap-2 px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 rounded-lg transition"
                onClick={() => { handleDeleteProperty(actionsProperty.id); closeCardActions() }}
              >
                <Trash2 className="w-4 h-4" /> Delete Property
              </button>
            </div>
            <button
              className="absolute top-3 right-3 text-gray-400 hover:text-gray-600"
              onClick={closeCardActions}
              aria-label="Close"
            >
              ×
            </button>
          </div>
        </div>
      )}
    </div>
  )
}

export default AdminDashboard