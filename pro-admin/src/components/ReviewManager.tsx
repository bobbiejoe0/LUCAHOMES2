import React, { useState, useEffect } from 'react'
import { Star, Plus, Edit, Trash2, MessageSquare, ThumbsUp, CheckCircle, XCircle } from 'lucide-react'
import { Review, ReviewFormData } from '../types'
import { uploadImage } from '../lib/vercel-blob'
// Switched to serverless API endpoints backed by MongoDB
import ReviewForm from './ReviewForm'
import toast from 'react-hot-toast'

interface ReviewManagerProps {
  propertyId: string
  propertyTitle: string
  onClose: () => void
}

const ReviewManager: React.FC<ReviewManagerProps> = ({ propertyId, propertyTitle, onClose }) => {
  const [reviews, setReviews] = useState<Review[]>([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [editingReview, setEditingReview] = useState<Review | undefined>()
  const [filter, setFilter] = useState<'all' | 'verified' | 'unverified' | 'with_response' | 'without_response'>('all')
  const [sortBy, setSortBy] = useState<'date' | 'rating' | 'helpful'>('date')

  useEffect(() => {
    fetchReviews()
  }, [propertyId])

  const fetchReviews = async () => {
    try {
      setLoading(true)
      const resp = await fetch(`/api/reviews?property_id=${encodeURIComponent(propertyId)}`)
      const body = await resp.json().catch(() => ({}))
      if (!resp.ok) throw new Error(body?.error || 'Failed to fetch reviews')
      const data: Review[] = body?.data || []
      setReviews(data)
    } catch (error) {
      console.error('Error fetching reviews:', error)
      toast.error('Failed to fetch reviews')
    } finally {
      setLoading(false)
    }
  }

  const handleCreateReview = async (data: ReviewFormData) => {
    try {
      let guestImageUrl: string | undefined
      if (data.guest_image && data.guest_image instanceof File) {
        guestImageUrl = await uploadImage(data.guest_image, `review-guest-${Date.now()}-${data.guest_image.name}`)
      }
      const resp = await fetch('/api/reviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          guest_image: guestImageUrl,
          date: data.review_date || new Date().toISOString(),
          response: data.host_response,
          created_at: new Date().toISOString(),
        }),
      })
      const body = await resp.json().catch(() => ({}))
      if (!resp.ok) throw new Error(body?.error || 'Failed to create review')
      await fetchReviews()
      await updatePropertyRating()
    } catch (error) {
      console.error('Error creating review:', error)
      throw error
    }
  }

  const handleUpdateReview = async (data: ReviewFormData) => {
    if (!editingReview) return

    try {
      let guestImageUrl: string | undefined
      if (data.guest_image && data.guest_image instanceof File) {
        guestImageUrl = await uploadImage(data.guest_image, `review-guest-${Date.now()}-${data.guest_image.name}`)
      }
      const resp = await fetch(`/api/reviews/${editingReview.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          ...data,
          guest_image: guestImageUrl ?? editingReview.guest_image,
          date: data.review_date || editingReview.date,
          response: data.host_response,
        }),
      })
      const body = await resp.json().catch(() => ({}))
      if (!resp.ok) throw new Error(body?.error || 'Failed to update review')
      await fetchReviews()
      await updatePropertyRating()
    } catch (error) {
      console.error('Error updating review:', error)
      throw error
    }
  }

  const handleDeleteReview = async (reviewId: string) => {
    if (!confirm('Are you sure you want to delete this review?')) return

    try {
      const resp = await fetch(`/api/reviews/${reviewId}`, { method: 'DELETE' })
      const body = await resp.json().catch(() => ({}))
      if (!resp.ok) {
        throw new Error(body?.error || `Delete failed with status ${resp.status}`)
      }
      await fetchReviews()
      await updatePropertyRating()
      toast.success('Review deleted successfully')
    } catch (error) {
      console.error('Error deleting review:', error)
      toast.error((error as any)?.message || 'Failed to delete review')
    }
  }

  const updatePropertyRating = async () => {
    try {
      // Recompute locally using current list
      const totalReviews = reviews.length
      const averageRating = totalReviews > 0 
        ? reviews.reduce((sum, review) => sum + review.rating, 0) / totalReviews 
        : 0
      await fetch(`/api/properties/${propertyId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ average_rating: averageRating, total_reviews: totalReviews }),
      })
    } catch (error) {
      console.error('Error updating property rating:', error)
    }
  }

  const toggleVerified = async (reviewId: string, currentVerified: boolean) => {
    try {
      const resp = await fetch(`/api/reviews/${reviewId}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ verified: !currentVerified }),
      })
      const body = await resp.json().catch(() => ({}))
      if (!resp.ok) throw new Error(body?.error || 'Failed to toggle verification')
      await fetchReviews()
      toast.success(`Review ${!currentVerified ? 'verified' : 'unverified'}`)
    } catch (error) {
      console.error('Error toggling verification:', error)
      toast.error('Failed to update verification status')
    }
  }

  const filteredReviews = reviews.filter(review => {
    switch (filter) {
      case 'verified':
        return review.verified
      case 'unverified':
        return !review.verified
      case 'with_response':
        return review.response && review.response.trim() !== ''
      case 'without_response':
        return !review.response || review.response.trim() === ''
      default:
        return true
    }
  })

  const sortedReviews = [...filteredReviews].sort((a, b) => {
    switch (sortBy) {
      case 'rating':
        return b.rating - a.rating
      case 'helpful':
        return (b.helpful_count || 0) - (a.helpful_count || 0)
      case 'date':
      default:
        return new Date(b.date).getTime() - new Date(a.date).getTime()
    }
  })

  const averageRating = reviews.length > 0 
    ? reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length 
    : 0

  const ratingDistribution = [5, 4, 3, 2, 1].map(rating => ({
    rating,
    count: reviews.filter(review => review.rating === rating).length,
    percentage: reviews.length > 0 ? (reviews.filter(review => review.rating === rating).length / reviews.length) * 100 : 0
  }))

  if (loading) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
        <div className="bg-white rounded-xl p-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600 mx-auto"></div>
          <p className="text-center mt-4">Loading reviews...</p>
        </div>
      </div>
    )
  }

  return (
    <>
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
          <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-bold text-gray-900">Reviews Manager</h2>
              <p className="text-gray-600">{propertyTitle}</p>
            </div>
            <div className="flex items-center space-x-4">
              <button
                onClick={() => setShowForm(true)}
                className="btn btn-primary"
              >
                <Plus className="w-4 h-4 mr-2" />
                Add Review
              </button>
              <button
                onClick={onClose}
                className="btn btn-secondary"
              >
                Close
              </button>
            </div>
          </div>

          <div className="p-6">
            {/* Statistics */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
              <div className="bg-gradient-to-r from-blue-50 to-blue-100 p-6 rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-blue-600 text-sm font-medium">Total Reviews</p>
                    <p className="text-3xl font-bold text-blue-900">{reviews.length}</p>
                  </div>
                  <MessageSquare className="w-8 h-8 text-blue-600" />
                </div>
              </div>

              <div className="bg-gradient-to-r from-yellow-50 to-yellow-100 p-6 rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-yellow-600 text-sm font-medium">Average Rating</p>
                    <div className="flex items-center">
                      <p className="text-3xl font-bold text-yellow-900">{averageRating.toFixed(1)}</p>
                      <Star className="w-6 h-6 text-yellow-400 fill-current ml-2" />
                    </div>
                  </div>
                  <Star className="w-8 h-8 text-yellow-600" />
                </div>
              </div>

              <div className="bg-gradient-to-r from-green-50 to-green-100 p-6 rounded-xl">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-green-600 text-sm font-medium">Verified Reviews</p>
                    <p className="text-3xl font-bold text-green-900">
                      {reviews.filter(r => r.verified).length}
                    </p>
                  </div>
                  <CheckCircle className="w-8 h-8 text-green-600" />
                </div>
              </div>
            </div>

            {/* Rating Distribution */}
            <div className="bg-gray-50 p-6 rounded-xl mb-8">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Rating Distribution</h3>
              <div className="space-y-3">
                {ratingDistribution.map(({ rating, count, percentage }) => (
                  <div key={rating} className="flex items-center space-x-4">
                    <div className="flex items-center space-x-1 w-16">
                      <span className="text-sm font-medium">{rating}</span>
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                    </div>
                    <div className="flex-1 bg-gray-200 rounded-full h-2">
                      <div
                        className="bg-yellow-400 h-2 rounded-full"
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <span className="text-sm text-gray-600 w-12">{count}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Filters and Sort */}
            <div className="flex flex-wrap items-center justify-between gap-4 mb-6">
              <div className="flex items-center space-x-4">
                <select
                  value={filter}
                  onChange={(e) => setFilter(e.target.value as any)}
                  className="input"
                >
                  <option value="all">All Reviews</option>
                  <option value="verified">Verified Only</option>
                  <option value="unverified">Unverified Only</option>
                  <option value="with_response">With Response</option>
                  <option value="without_response">Without Response</option>
                </select>

                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="input"
                >
                  <option value="date">Sort by Date</option>
                  <option value="rating">Sort by Rating</option>
                  <option value="helpful">Sort by Helpful</option>
                </select>
              </div>

              <p className="text-sm text-gray-600">
                Showing {sortedReviews.length} of {reviews.length} reviews
              </p>
            </div>

            {/* Reviews List */}
            <div className="space-y-4">
              {sortedReviews.length === 0 ? (
                <div className="text-center py-12">
                  <MessageSquare className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                  <p className="text-gray-600">No reviews found</p>
                </div>
              ) : (
                sortedReviews.map((review) => (
                  <div key={review.id} className="border rounded-xl p-6 hover:shadow-md transition-shadow">
                    <div className="flex items-start justify-between mb-4">
                      <div className="flex items-start space-x-4">
                        {review.guest_image && (
                          <img
                            src={review.guest_image}
                            alt={review.guest_name}
                            className="w-12 h-12 rounded-full object-cover"
                          />
                        )}
                        <div>
                          <div className="flex items-center space-x-2">
                            <h4 className="font-semibold text-gray-900">{review.guest_name}</h4>
                            {review.verified && (
                              <CheckCircle className="w-4 h-4 text-green-500" />
                            )}
                          </div>
                          <div className="flex items-center space-x-2 mt-1">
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
                            <span className="text-sm text-gray-600">
                              {new Date(review.date).toLocaleDateString()}
                            </span>
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => toggleVerified(review.id, review.verified || false)}
                          className={`p-2 rounded-lg transition-colors ${
                            review.verified 
                              ? 'bg-green-100 text-green-600 hover:bg-green-200' 
                              : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          }`}
                          title={review.verified ? 'Unverify' : 'Verify'}
                        >
                          {review.verified ? <CheckCircle className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
                        </button>
                        <button
                          onClick={() => {
                            setEditingReview(review)
                            setShowForm(true)
                          }}
                          className="p-2 bg-blue-100 text-blue-600 rounded-lg hover:bg-blue-200 transition-colors"
                        >
                          <Edit className="w-4 h-4" />
                        </button>
                        <button
                          onClick={() => handleDeleteReview(review.id)}
                          className="p-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition-colors"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <p className="text-gray-700 mb-4">{review.comment}</p>

                    {review.response && (
                      <div className="bg-gray-50 p-4 rounded-lg">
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

                    {(review.helpful_count || 0) > 0 && (
                      <div className="flex items-center mt-4 text-sm text-gray-600">
                        <ThumbsUp className="w-4 h-4 mr-1" />
                        {review.helpful_count} people found this helpful
                      </div>
                    )}
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      </div>

      {showForm && (
        <ReviewForm
          review={editingReview}
          propertyId={propertyId}
          onSubmit={editingReview ? handleUpdateReview : handleCreateReview}
          onClose={() => {
            setShowForm(false)
            setEditingReview(undefined)
          }}
        />
      )}
    </>
  )
}

export default ReviewManager