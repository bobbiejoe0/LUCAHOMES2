import React, { useState, useEffect } from 'react'
import { Star, Upload, X, Trash2 } from 'lucide-react'
import { Review, ReviewFormData } from '../types'
import toast from 'react-hot-toast'

interface ReviewFormProps {
  review?: Review
  propertyId: string
  onSubmit: (data: ReviewFormData) => Promise<void>
  onClose: () => void
}

const ReviewForm: React.FC<ReviewFormProps> = ({ review, propertyId, onSubmit, onClose }) => {
  const [formData, setFormData] = useState<ReviewFormData>({
    property_id: propertyId,
    guest_name: '',
    guest_email: '',
    guest_image: null,
    rating: 5,
    comment: '',
    review_date: '',
    host_response: '',
    response_date: '',
    verified: false,
    helpful_count: 0
  })

  const [isSubmitting, setIsSubmitting] = useState(false)
  const [imageUploading, setImageUploading] = useState(false)
  const [hoveredRating, setHoveredRating] = useState(0)

  useEffect(() => {
    if (review) {
      setFormData({
        property_id: propertyId,
        guest_name: review.guest_name,
        guest_email: review.guest_email || '',
        guest_image: null,
        rating: review.rating,
        comment: review.comment,
        review_date: review.date || '',
        host_response: review.response || '',
        response_date: review.response_date || '',
        verified: review.verified || false,
        helpful_count: review.helpful_count || 0
      })
    }
  }, [review])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? (e.target as HTMLInputElement).checked : value
    }))
  }

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB')
      return
    }

    setImageUploading(true)
    try {
      setFormData(prev => ({ ...prev, guest_image: file }))
      toast.success('Image selected successfully')
    } catch (error) {
      console.error('Error selecting image:', error)
      toast.error('Failed to select image')
    } finally {
      setImageUploading(false)
    }
  }

  const handleRemoveImage = () => {
    setFormData(prev => ({ ...prev, guest_image: null }))
    toast.success('Image removed')
  }

  const handleRatingClick = (rating: number) => {
    setFormData(prev => ({ ...prev, rating }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    if (!formData.guest_name.trim()) {
      toast.error('Guest name is required')
      return
    }

    if (!formData.comment.trim()) {
      toast.error('Review comment is required')
      return
    }

    if (formData.rating < 1 || formData.rating > 5) {
      toast.error('Rating must be between 1 and 5')
      return
    }

    setIsSubmitting(true)
    try {
      await onSubmit(formData)
      toast.success(review ? 'Review updated successfully' : 'Review created successfully')
      onClose()
    } catch (error) {
      console.error('Error submitting review:', error)
      toast.error('Failed to save review')
    } finally {
      setIsSubmitting(false)
    }
  }

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-xl font-bold text-gray-900">
            {review ? 'Edit Review' : 'Add New Review'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-6">
          {/* Guest Information */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Guest Information</h3>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Guest Name *
                </label>
                <input
                  type="text"
                  name="guest_name"
                  value={formData.guest_name}
                  onChange={handleInputChange}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Guest Email
                </label>
                <input
                  type="email"
                  name="guest_email"
                  value={formData.guest_email}
                  onChange={handleInputChange}
                  className="input"
                />
              </div>
            </div>

            {/* Guest Image */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Guest Profile Image
              </label>
              <div className="flex items-center space-x-4">
                {formData.guest_image && (
                  <div className="relative">
                    <img
                      src={URL.createObjectURL(formData.guest_image)}
                      alt="Guest"
                      className="w-16 h-16 rounded-full object-cover"
                    />
                    <button
                      type="button"
                      onClick={handleRemoveImage}
                      className="absolute -top-2 -right-2 bg-red-500 text-white rounded-full p-1 hover:bg-red-600"
                    >
                      <Trash2 className="w-3 h-3" />
                    </button>
                  </div>
                )}
                <label className="btn btn-secondary cursor-pointer">
                  <Upload className="w-4 h-4 mr-2" />
                  {imageUploading ? 'Uploading...' : 'Upload Image'}
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageUpload}
                    className="hidden"
                    disabled={imageUploading}
                  />
                </label>
              </div>
            </div>
          </div>

          {/* Review Details */}
          <div className="space-y-4">
            <h3 className="text-lg font-semibold text-gray-900">Review Details</h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Review Date *
                </label>
                <input
                  type="date"
                  name="review_date"
                  value={formData.review_date || ''}
                  onChange={handleInputChange}
                  className="input"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Helpful Count
                </label>
                <input
                  type="number"
                  name="helpful_count"
                  value={formData.helpful_count}
                  onChange={handleInputChange}
                  min="0"
                  className="input"
                />
              </div>
            </div>

            {/* Rating */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Rating *
              </label>
              <div className="flex items-center space-x-1">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    onClick={() => handleRatingClick(star)}
                    onMouseEnter={() => setHoveredRating(star)}
                    onMouseLeave={() => setHoveredRating(0)}
                    className="p-1 hover:scale-110 transition-transform"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        star <= (hoveredRating || formData.rating)
                          ? 'text-yellow-400 fill-current'
                          : 'text-gray-300'
                      }`}
                    />
                  </button>
                ))}
                <span className="ml-3 text-lg font-semibold text-gray-700">
                  {formData.rating}/5
                </span>
              </div>
            </div>

            {/* Review Comment */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Review Comment *
              </label>
              <textarea
                name="comment"
                value={formData.comment}
                onChange={handleInputChange}
                rows={4}
                className="input"
                placeholder="Write the guest's review..."
                required
              />
            </div>

            {/* Host Response */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Host Response
              </label>
              <textarea
                name="host_response"
                value={formData.host_response}
                onChange={handleInputChange}
                rows={3}
                className="input"
                placeholder="Host's response to the review (optional)..."
              />
            </div>

            {formData.host_response && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Response Date
                </label>
                <input
                  type="date"
                  name="response_date"
                  value={formData.response_date || ''}
                  onChange={handleInputChange}
                  className="input"
                />
              </div>
            )}

            {/* Verified Checkbox */}
            <div className="flex items-center">
              <input
                type="checkbox"
                name="verified"
                checked={formData.verified}
                onChange={handleInputChange}
                className="h-4 w-4 text-primary-600 focus:ring-primary-500 border-gray-300 rounded"
              />
              <label className="ml-2 block text-sm text-gray-700">
                Verified Review
              </label>
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex items-center justify-end space-x-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="btn btn-secondary"
              disabled={isSubmitting}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={isSubmitting || imageUploading}
            >
              {isSubmitting ? 'Saving...' : review ? 'Update Review' : 'Create Review'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}

export default ReviewForm