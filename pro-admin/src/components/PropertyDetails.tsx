import React from 'react'
import { X, MapPin, Star, Shield, Wifi, Car, Coffee, Tv, AirVent } from 'lucide-react'
import { Property } from '../types'

interface PropertyDetailsProps {
  property: Property
  onClose: () => void
}

const PropertyDetails: React.FC<PropertyDetailsProps> = ({ property, onClose }) => {
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'available':
        return 'bg-green-100 text-green-800'
      case 'booked':
        return 'bg-yellow-100 text-yellow-800'
      case 'maintenance':
        return 'bg-red-100 text-red-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  const getAmenityIcon = (amenity: string) => {
    const amenityLower = amenity.toLowerCase()
    if (amenityLower.includes('wifi') || amenityLower.includes('internet')) return <Wifi className="w-4 h-4" />
    if (amenityLower.includes('parking') || amenityLower.includes('car')) return <Car className="w-4 h-4" />
    if (amenityLower.includes('coffee') || amenityLower.includes('kitchen')) return <Coffee className="w-4 h-4" />
    if (amenityLower.includes('tv') || amenityLower.includes('television')) return <Tv className="w-4 h-4" />
    if (amenityLower.includes('air') || amenityLower.includes('ac')) return <AirVent className="w-4 h-4" />
    return <Star className="w-4 h-4" />
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Property Details</h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <div className="p-6 space-y-8">
          {/* Header Section */}
          <div className="space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900">{property.title}</h1>
                <div className="flex items-center text-gray-600 mt-2">
                  <MapPin className="w-5 h-5 mr-2" />
                  {property.location}
                </div>
              </div>
              <div className="text-right">
                <div className="text-3xl font-bold text-primary-600">₦{property.price}</div>
                <div className="text-gray-600">
                  {property.display_price_label === 'day' ? 'per day' : property.display_price_label === 'full' ? 'full price' : 'per night'}
                </div>
                <div className={`inline-block px-3 py-1 rounded-full text-sm font-medium mt-2 ${getStatusColor(property.status)}`}>
                  {property.status}
                </div>
              </div>
            </div>

            {property.average_rating > 0 && (
              <div className="flex items-center">
                <Star className="w-5 h-5 text-yellow-400 fill-current" />
                <span className="ml-1 text-lg font-semibold">{property.average_rating.toFixed(1)}</span>
                <span className="ml-1 text-gray-600">({property.total_reviews} reviews)</span>
              </div>
            )}
          </div>

          {/* Image Gallery */}
          {property.images && property.images.length > 0 && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-900">Photos</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {property.images.map((image, index) => {
                  const safeSrc = image?.startsWith('http') || image?.startsWith('/') ? image : `/${image}`
                  return (
                    <img
                      key={index}
                      src={safeSrc}
                      alt={`${property.title} ${index + 1}`}
                      className="w-full h-64 object-cover rounded-lg"
                    />
                  )
                })}
              </div>
            </div>
          )}

          {/* Video */}
          {property.video_url && (
            <div className="space-y-4">
              <h3 className="text-xl font-semibold text-gray-900">Video Tour</h3>
              <div className="aspect-video">
                <iframe
                  src={property.video_url.replace('watch?v=', 'embed/')}
                  className="w-full h-full rounded-lg"
                  allowFullScreen
                />
              </div>
            </div>
          )}

          {/* Property Info */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-6">
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Property Information</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Property Type</span>
                    <span className="font-medium capitalize">{property.property_type}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Bedrooms</span>
                    <span className="font-medium">{property.bedrooms}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Bathrooms</span>
                    <span className="font-medium">{property.bathrooms}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Area</span>
                    <span className="font-medium">{property.area} sq ft</span>
                  </div>
                  {property.latitude && property.longitude && (
                    <div className="flex items-center justify-between">
                      <span className="text-gray-600">Coordinates</span>
                      <span className="font-medium">{property.latitude}, {property.longitude}</span>
                    </div>
                  )}
                </div>
              </div>

              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Booking Settings</h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Check-in</span>
                    <span className="font-medium">{property.check_in_time || 'Not set'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Check-out</span>
                    <span className="font-medium">{property.check_out_time || 'Not set'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Minimum Stay</span>
                    <span className="font-medium">{property.minimum_stay || 1} nights</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Maximum Stay</span>
                    <span className="font-medium">{property.maximum_stay || 30} nights</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Instant Book</span>
                    <span className="font-medium">{property.instant_book ? 'Yes' : 'No'}</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600">Cancellation Policy</span>
                    <span className="font-medium capitalize">{property.cancellation_policy || 'Moderate'}</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-6">
              {/* Host Information */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-4">Host Information</h3>
                <div className="flex items-start space-x-4">
                  {property.host_image && (
                    <img
                      src={property.host_image}
                      alt={property.host_name}
                      className="w-16 h-16 rounded-full object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <h4 className="text-lg font-semibold text-gray-900">{property.host_name}</h4>
                    {property.host_bio && (
                      <p className="text-gray-600 mt-2">{property.host_bio}</p>
                    )}
                    <div className="mt-3 space-y-2">
                      {property.host_response_rate && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Response Rate</span>
                          <span className="font-medium">{property.host_response_rate}%</span>
                        </div>
                      )}
                      {property.host_response_time && (
                        <div className="flex items-center justify-between">
                          <span className="text-gray-600">Response Time</span>
                          <span className="font-medium capitalize">{property.host_response_time}</span>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Description */}
          <div>
            <h3 className="text-xl font-semibold text-gray-900 mb-4">Description</h3>
            <p className="text-gray-700 leading-relaxed">{property.description}</p>
          </div>

          {/* Amenities */}
          {property.amenities && property.amenities.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">Amenities</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                {property.amenities.map((amenity, index) => (
                  <div key={index} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                    {getAmenityIcon(amenity)}
                    <span className="text-gray-700">{amenity}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* House Rules */}
          {property.house_rules && property.house_rules.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">House Rules</h3>
              <div className="space-y-2">
                {property.house_rules.map((rule, index) => (
                  <div key={index} className="flex items-start space-x-3 p-3 bg-gray-50 rounded-lg">
                    <Shield className="w-5 h-5 text-gray-600 mt-0.5" />
                    <span className="text-gray-700">{rule}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Reviews */}
          {property.reviews && property.reviews.length > 0 && (
            <div>
              <h3 className="text-xl font-semibold text-gray-900 mb-4">
                Reviews ({property.reviews.length})
              </h3>
              <div className="space-y-4">
                {property.reviews.slice(0, 5).map((review) => (
                  <div key={review.id} className="border rounded-lg p-4">
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center space-x-3">
                        {review.guest_image && (
                          <img
                            src={review.guest_image}
                            alt={review.guest_name}
                            className="w-10 h-10 rounded-full object-cover"
                          />
                        )}
                        <div>
                          <h4 className="font-semibold text-gray-900">{review.guest_name}</h4>
                          <div className="flex items-center">
                            {[...Array(5)].map((_, i) => (
                              <Star
                                key={i}
                                className={`w-4 h-4 ${
                                  i < review.rating ? 'text-yellow-400 fill-current' : 'text-gray-300'
                                }`}
                              />
                            ))}
                          </div>
                        </div>
                      </div>
                      <span className="text-sm text-gray-600">{new Date(review.date).toLocaleDateString()}</span>
                    </div>
                    <p className="text-gray-700 mb-3">{review.comment}</p>
                    {review.response && (
                      <div className="bg-gray-50 p-3 rounded-lg">
                        <div className="flex items-center justify-between mb-2">
                          <span className="font-medium text-gray-900">Host Response</span>
                          {review.response_date && (
                            <span className="text-sm text-gray-600">
                              {new Date(review.response_date).toLocaleDateString()}
                            </span>
                          )}
                        </div>
                        <p className="text-gray-700">{review.response}</p>
                      </div>
                    )}
                  </div>
                ))}
                {property.reviews.length > 5 && (
                  <p className="text-center text-gray-600">
                    And {property.reviews.length - 5} more reviews...
                  </p>
                )}
              </div>
            </div>
          )}

          {/* Timestamps */}
          <div className="border-t pt-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm text-gray-600">
              <div>
                <span className="font-medium">Created:</span> {new Date(property.created_at).toLocaleString()}
              </div>
              <div>
                <span className="font-medium">Last Updated:</span> {new Date(property.updated_at).toLocaleString()}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default PropertyDetails