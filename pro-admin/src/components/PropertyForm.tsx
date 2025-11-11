import React, { useState, useEffect } from 'react'
import { createPortal } from 'react-dom'
import { X, Upload, Trash2, Plus, Star, Clock, Users, Home } from 'lucide-react'
// Supabase is no longer used directly here; operations go via serverless API
import { uploadImage, uploadMultipleImages, deleteImage, uploadFile } from '../lib/vercel-blob'
import { Property, PropertyFormData } from '../types'
import toast from 'react-hot-toast'

interface PropertyFormProps {
  property?: Property | null
  onClose: () => void
}

const PropertyForm: React.FC<PropertyFormProps> = ({ property, onClose }) => {
  const [formData, setFormData] = useState<PropertyFormData>({
    title: '',
    description: '',
    price: 0,
    category: '', // Add category field
    display_price_label: 'night',
    section: 'apartment',
    location: '',
    whatsapp_number: '',
    latitude: undefined,
    longitude: undefined,
    bedrooms: 1,
    bathrooms: 1,
    area: 0,
    land_dimensions: '',
    area_mode: 'sqft',
    property_type: 'studio',
    status: 'available',
    images: [],
    video_url: '',
    amenities: [],
    host_name: '',
    host_image: undefined,
    host_bio: '',
    host_response_rate: 100,
    host_response_time: 'within an hour',
    house_rules: [],
    cancellation_policy: 'moderate',
    check_in_time: '15:00',
    check_out_time: '11:00',
    minimum_stay: 1,
    maximum_stay: 30,
    instant_book: false
  })

  const [existingImages, setExistingImages] = useState<string[]>([])
  const [existingHostImage, setExistingHostImage] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [newAmenity, setNewAmenity] = useState('')
  const [newHouseRule, setNewHouseRule] = useState('')

  // Improve modal visibility and UX: lock background scroll and close on Escape
  useEffect(() => {
    const previousOverflow = document.body.style.overflow
    document.body.style.overflow = 'hidden'

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose()
      }
    }
    window.addEventListener('keydown', onKeyDown)

    return () => {
      document.body.style.overflow = previousOverflow
      window.removeEventListener('keydown', onKeyDown)
    }
  }, [onClose])

  // Section to type mapping
  const SECTION_TYPE_MAP: Record<PropertyFormData['section'], string[]> = {
    apartment: ['studio', 'one-bedroom', 'two-bedroom', 'duplex', 'penthouse', 'loft'],
    boat: ['yacht', 'speedboat', 'canoe', 'sailboat', 'houseboat'],
    'beach house': ['bungalow', 'villa', 'cottage', 'luxury beach house'],
    'building and selling': ['land', 'commercial', 'office', 'retail', 'mixed-use'],
    furniture: ['sofa', 'bed', 'dining set', 'wardrobe', 'office desk'],
    cars: ['sedan', 'suv', 'truck', 'coupe', 'convertible', 'sprinter bus']
  }

  // Normalize legacy/unknown section values into the new categories
  const VALID_SECTIONS: PropertyFormData['section'][] = [
    'apartment',
    'boat',
    'beach house',
    'building and selling',
    'furniture',
    'cars'
  ]

  const LEGACY_SECTION_MAP: Record<string, PropertyFormData['section']> = {
    property: 'apartment',
    car: 'cars',
    land: 'building and selling',
    commercial: 'building and selling'
  }

  const normalizeSection = (value?: string): PropertyFormData['section'] => {
    if (!value) return 'apartment'
    const v = value.toLowerCase()
    if (LEGACY_SECTION_MAP[v]) return LEGACY_SECTION_MAP[v]
    return (VALID_SECTIONS.includes(v as PropertyFormData['section'])
      ? (v as PropertyFormData['section'])
      : 'apartment')
  }

  useEffect(() => {
    if (property) {
      const incomingSection = normalizeSection(property.section)
      const typeOptions = SECTION_TYPE_MAP[incomingSection] || []
      const incomingType = (
        property.property_type && typeOptions.includes(property.property_type)
          ? property.property_type
          : (typeOptions[0] || 'studio')
      )
      // Derive price from possible backend fields
      const normalizedPrice = (
        typeof (property as any).price === 'number' && !Number.isNaN((property as any).price)
          ? (property as any).price
          : (typeof (property as any).price_per_night === 'number' && !Number.isNaN((property as any).price_per_night)
              ? (property as any).price_per_night
              : (typeof (property as any).full_price === 'number' && !Number.isNaN((property as any).full_price)
                  ? (property as any).full_price
                  : (typeof (property as any).rent_price_per_day === 'number' && !Number.isNaN((property as any).rent_price_per_day)
                      ? (property as any).rent_price_per_day
                      : 0))))
      setFormData({
        title: property.title || '',
        description: property.description || '',
        price: normalizedPrice,
        display_price_label: (property.display_price_label as any) || 'night',
        section: incomingSection,
        location: property.location || '',
        whatsapp_number: property.whatsapp_number || '',
        latitude: property.latitude,
        longitude: property.longitude,
        bedrooms: property.bedrooms || 1,
        bathrooms: property.bathrooms || 1,
        area: property.area || 0,
        land_dimensions: property.land_dimensions || '',
        area_mode: property.land_dimensions ? 'dimensions' : 'sqft',
        property_type: incomingType,
        status: property.status || 'available',
        images: [],
        video_url: property.video_url || '',
        amenities: property.amenities || [],
        host_name: property.host_name || '',
        host_image: undefined,
        host_bio: property.host_bio || '',
        host_response_rate: property.host_response_rate || 100,
        host_response_time: property.host_response_time || 'within an hour',
        house_rules: property.house_rules || [],
        cancellation_policy: property.cancellation_policy || 'moderate',
        check_in_time: property.check_in_time || '15:00',
        check_out_time: property.check_out_time || '11:00',
        minimum_stay: property.minimum_stay || 1,
        maximum_stay: property.maximum_stay || 30,
        instant_book: property.instant_book || false
      })
      setExistingImages(property.images || [])
      setExistingHostImage(property.host_image || '')
    }
  }, [property])

  // Keep property_type valid when section changes
  useEffect(() => {
    const validTypes = SECTION_TYPE_MAP[formData.section] || []
    if (!validTypes.includes(formData.property_type)) {
      setFormData(prev => ({ ...prev, property_type: validTypes[0] || '' }))
    }
  }, [formData.section])

  // Default pricing label based on section when it changes
  useEffect(() => {
    const s = (formData.section || 'apartment').toLowerCase()
    const nextLabel: PropertyFormData['display_price_label'] =
      s.includes('land') || s.includes('building') || s.includes('furniture')
        ? 'full'
        : (s.includes('boat') || s.includes('car') || s.includes('cars'))
          ? 'day'
          : 'night'
    setFormData(prev => ({ ...prev, display_price_label: nextLabel }))
  }, [formData.section])

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) => {
    const { name, value, type } = e.target
    setFormData(prev => ({
      ...prev,
      // Allow empty input for numeric fields so users can edit freely
      [name]: type === 'checkbox'
        ? (e.target as HTMLInputElement).checked
        : type === 'number'
          ? (value === '' ? (undefined as any) : (parseFloat(value) as any))
          : value
    }))
  }

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || [])
    setFormData(prev => ({
      ...prev,
      images: [...prev.images, ...files]
    }))
  }

  const handleHostImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (file) {
      setFormData(prev => ({
        ...prev,
        host_image: file
      }))
    }
  }

  const removeImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: prev.images.filter((_, i) => i !== index)
    }))
  }

  const removeExistingImage = async (index: number) => {
    const imageUrl = existingImages[index]
    try {
      // Attempt remote delete for Vercel Blob URLs; non-blob URLs are skipped inside helper
      await deleteImage(imageUrl)
      const updatedImages = existingImages.filter((_, i) => i !== index)
      setExistingImages(updatedImages)

      // Persist removal immediately so it doesn't reappear later
      if (property && property.id) {
        const resp = await fetch(`/api/properties/${property.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ 
            images: updatedImages, 
            // Ensure cover image points to the first remaining image
            image_url: updatedImages[0] || '',
            updated_at: new Date().toISOString() 
          }),
        })
        const body = await resp.json().catch(() => ({}))
        if (!resp.ok) {
          throw new Error(body?.error || `Update failed (${resp.status})`)
        }
      }
      toast.success('Image removed and saved')
    } catch (error) {
      toast.error('Failed to remove image')
    }
  }

  // Manually set an existing image as the cover
  const makeCoverExistingImage = async (index: number) => {
    try {
      const reordered = [existingImages[index], ...existingImages.filter((_, i) => i !== index)]
      setExistingImages(reordered)
      if (property && property.id) {
        const resp = await fetch(`/api/properties/${property.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            images: reordered,
            image_url: reordered[0] || '',
            updated_at: new Date().toISOString(),
          }),
        })
        const body = await resp.json().catch(() => ({}))
        if (!resp.ok) throw new Error(body?.error || `Update failed (${resp.status})`)
      }
      toast.success('Cover image updated')
    } catch (err) {
      toast.error('Failed to set cover image')
    }
  }

  // Mark a newly added image as cover (local reorder; persisted on save)
  const makeCoverNewImage = (index: number) => {
    setFormData(prev => ({
      ...prev,
      images: [prev.images[index], ...prev.images.filter((_, i) => i !== index)]
    }))
    toast.success('New image set as cover (save to apply)')
  }

  const addAmenity = () => {
    if (newAmenity.trim()) {
      setFormData(prev => ({
        ...prev,
        amenities: [...prev.amenities, newAmenity.trim()]
      }))
      setNewAmenity('')
    }
  }

  const removeAmenity = (index: number) => {
    setFormData(prev => ({
      ...prev,
      amenities: prev.amenities.filter((_, i) => i !== index)
    }))
  }

  const addHouseRule = () => {
    const newRule = newHouseRule.trim()
    if (newRule) {
      setFormData(prev => ({
        ...prev,
        house_rules: [...(prev.house_rules || []), newRule]
      }))
      setNewHouseRule('')
    }
  }

  const removeHouseRule = (index: number) => {
    setFormData(prev => ({
      ...prev,
      house_rules: (prev.house_rules || []).filter((_, i) => i !== index)
    }))
  }

  // Add to initial form state inside useEffect when loading existing property
  useEffect(() => {
    if (property) {
      setFormData((prev) => ({
        ...prev,
        cleaning_fee: property.cleaning_fee ?? undefined,
        service_fee: property.service_fee ?? undefined,
      }))
    }
  }, [property])

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setLoading(true)

    try {

      // Upload new images
      let imageUrls: string[] = [...existingImages]
      if (formData.images.length > 0) {
        const newImageUrls = await uploadMultipleImages(formData.images)
        // Put newly added images FIRST so the latest becomes the cover
        imageUrls = [...newImageUrls, ...imageUrls]
      }

      // Upload host image
      let hostImageUrl = existingHostImage
      if (formData.host_image) {
        hostImageUrl = await uploadImage(formData.host_image, `host-${Date.now()}-${formData.host_image.name}`)
      }

      // Map price fields based on section/category
      const sectionLower = (formData.section || '').toLowerCase()
      const propertyData: any = {
        title: formData.title,
        description: formData.description,
        // Base price kept for backward compatibility
        price: formData.price,
        display_price: formData.price,
        display_price_label: formData.display_price_label,
        section: formData.section,
        location: formData.location,
        whatsapp_number: formData.whatsapp_number,
        latitude: formData.latitude,
        longitude: formData.longitude,
        bedrooms: formData.bedrooms,
        bathrooms: formData.bathrooms,
        area: formData.area,
        land_dimensions: formData.area_mode === 'dimensions' ? formData.land_dimensions : undefined,
        property_type: formData.property_type,
        status: formData.status,
        images: imageUrls,
        // Explicitly set cover image used by public site cards
        image_url: imageUrls[0] || property?.image_url || '',
        video_url: formData.video_url,
        amenities: formData.amenities,
        host_name: formData.host_name,
        host_image: hostImageUrl,
        host_bio: formData.host_bio,
        host_response_rate: formData.host_response_rate,
        host_response_time: formData.host_response_time,
        house_rules: formData.house_rules,
        cancellation_policy: formData.cancellation_policy,
        check_in_time: formData.check_in_time,
        check_out_time: formData.check_out_time,
        minimum_stay: formData.minimum_stay,
        maximum_stay: formData.maximum_stay,
        instant_book: formData.instant_book,
        updated_at: new Date().toISOString()
      }

      // Assign specific price field
      if (sectionLower.includes('boat') || sectionLower.includes('car') || sectionLower.includes('cars')) {
        propertyData.rent_price_per_day = formData.price
      } else if (sectionLower.includes('land') || sectionLower.includes('building') || sectionLower.includes('furniture')) {
        propertyData.full_price = formData.price
      } else {
        propertyData.price_per_night = formData.price
      }

      if (property) {
        // Update existing property via serverless API
        const resp = await fetch(`/api/properties/${property.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(propertyData),
        })
        const body = await resp.json().catch(() => ({}))
        if (!resp.ok) {
          throw new Error(body?.error || `Update failed with status ${resp.status}`)
        }
        toast.success('Property updated successfully')
      } else {
        // Create new property via serverless API
        const resp = await fetch('/api/properties', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ...propertyData,
            created_at: new Date().toISOString(),
          }),
        })
        const body = await resp.json().catch(() => ({}))
        if (!resp.ok) {
          throw new Error(body?.error || `Create failed with status ${resp.status}`)
        }
        toast.success('Property created successfully')
      }

      onClose()
    } catch (error) {
      console.error('Error saving property:', error)
      const message = (error as any)?.message || 'Failed to save property'
      toast.error(message)
    } finally {
      setLoading(false)
    }
  }

  return createPortal(
    <div
      className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-[1000] p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="property-form-title"
      onClick={onClose}
    >
      <div
        className="bg-white rounded-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 id="property-form-title" className="text-2xl font-bold text-gray-900">
            {property ? 'Edit Property' : 'Add New Property'}
          </h2>
          <button
            onClick={onClose}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <X className="w-6 h-6" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="p-6 space-y-8">
          {/* Basic Information */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Home className="w-5 h-5" />
              Basic Information
            </h3>
            
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <label className="admin-label">Property Title</label>
              <input
                type="text"
                name="title"
                value={formData.title}
                onChange={handleInputChange}
                className="admin-input"
              />
            </div>

            <div>
              <label className="admin-label">Section</label>
              <select
                name="section"
                value={formData.section}
                onChange={handleInputChange}
                className="admin-select"
              >
                <option value="apartment">Apartment</option>
                <option value="boat">Boat</option>
                <option value="beach house">Beach House</option>
                <option value="building and selling">Building and Selling</option>
                <option value="furniture">Furniture</option>
                <option value="cars">Cars</option>
              </select>
            </div>

            <div>
              <label className="admin-label">Property Type</label>
              <select
                name="property_type"
                value={formData.property_type}
                onChange={handleInputChange}
                className="admin-select"
              >
                {(SECTION_TYPE_MAP[formData.section] || []).map((t) => (
                  <option key={t} value={t}>{t.split(' ').map((w) => w.charAt(0).toUpperCase() + w.slice(1)).join(' ')}</option>
                ))}
              </select>
            </div>

              <div>
                <label className="admin-label">
                  {(() => {
                    const s = (formData.section || 'apartment').toLowerCase()
                    if (s.includes('land') || s.includes('building') || s.includes('furniture')) return 'Full Price (₦)'
                    if (s.includes('boat') || s.includes('car')) return 'Price per Day (₦)'
                    return 'Price per Night (₦)'
                  })()}
                </label>
              <input
                type="number"
                name="price"
                value={formData.price ?? ''}
                onChange={handleInputChange}
                className="admin-input"
                min="0"
                step="0.01"
              />

              <div className="mt-2">
                <label className="admin-label">Pricing Label</label>
                <select
                  name="display_price_label"
                  value={formData.display_price_label}
                  onChange={handleInputChange}
                  className="admin-select"
                >
                  <option value="night">Per Night</option>
                  <option value="day">Per Day</option>
                  <option value="full">Full Price</option>
                </select>
              </div>
              </div>

              <div>
                <label className="admin-label">Status</label>
                <select
                  name="status"
                  value={formData.status}
                  onChange={handleInputChange}
                  className="admin-select"
                >
                  <option value="available">Available</option>
                  <option value="booked">Booked</option>
                  <option value="maintenance">Maintenance</option>
                </select>
              </div>

              <div>
                <label className="admin-label">Bedrooms</label>
                <input
                  type="number"
                  name="bedrooms"
                  value={formData.bedrooms ?? ''}
                  onChange={handleInputChange}
                  className="admin-input"
                  min="0"
                />
              </div>

              <div>
                <label className="admin-label">Bathrooms</label>
                <input
                  type="number"
                  name="bathrooms"
                  value={formData.bathrooms ?? ''}
                  onChange={handleInputChange}
                  className="admin-input"
                  min="0"
                  step="0.5"
                />
              </div>

              <div>
                <label className="admin-label">Area</label>
                <div className="flex items-center gap-2 mb-2">
                  <label className="flex items-center gap-1 text-sm">
                    <input
                      type="radio"
                      name="area_mode"
                      value="sqft"
                      checked={formData.area_mode === 'sqft'}
                      onChange={handleInputChange}
                    />
                    <span>Square feet</span>
                  </label>
                  <label className="flex items-center gap-1 text-sm">
                    <input
                      type="radio"
                      name="area_mode"
                      value="dimensions"
                      checked={formData.area_mode === 'dimensions'}
                      onChange={handleInputChange}
                    />
                    <span>Dimensions (e.g., 60x120 ft)</span>
                  </label>
                </div>
                {formData.area_mode === 'sqft' ? (
                  <input
                    type="number"
                    name="area"
                    value={formData.area ?? ''}
                    onChange={handleInputChange}
                    className="admin-input"
                    min="0"
                    placeholder="Enter area in square feet"
                  />
                ) : (
                  <input
                    type="text"
                    name="land_dimensions"
                    value={formData.land_dimensions || ''}
                    onChange={handleInputChange}
                    className="admin-input"
                    placeholder="e.g., 60x120 ft"
                  />
                )}
              </div>

              <div>
                <label className="admin-label">Location</label>
                <input
                  type="text"
                  name="location"
                  value={formData.location}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">WhatsApp Number</label>
                <input
                  type="tel"
                  name="whatsapp_number"
                  value={formData.whatsapp_number || ''}
                  onChange={handleInputChange}
                  className="admin-input"
                  placeholder="e.g. +2348012345678"
                />
              </div>

              <div>
                <label className="admin-label">Latitude</label>
                <input
                  type="number"
                  name="latitude"
                  value={formData.latitude ?? ''}
                  onChange={handleInputChange}
                  className="admin-input"
                  step="any"
                />
              </div>

              <div>
                <label className="admin-label">Longitude</label>
                <input
                  type="number"
                  name="longitude"
                  value={formData.longitude ?? ''}
                  onChange={handleInputChange}
                  className="admin-input"
                  step="any"
                />
              </div>
            </div>

            <div>
              <label className="admin-label">Description</label>
              <textarea
                name="description"
                value={formData.description}
                onChange={handleInputChange}
                rows={4}
                className="admin-textarea"
              />
            </div>

            <div>
              <label className="admin-label">Video</label>
              <div className="flex gap-2">
                <input
                  type="url"
                  name="video_url"
                  value={formData.video_url}
                  onChange={handleInputChange}
                  className="admin-input flex-1"
                  placeholder="Paste video URL (YouTube/Vimeo) or upload a file"
                />
                <input
                  type="file"
                  accept="video/*"
                  onChange={async (e) => {
                    const file = e.target.files?.[0]
                    if (!file) return
                    try {
                      const url = await uploadFile(file, `video-${Date.now()}-${file.name}`)
                      setFormData(prev => ({ ...prev, video_url: url }))
                      toast.success('Video uploaded')
                    } catch (err) {
                      toast.error('Failed to upload video')
                    }
                  }}
                  className="admin-input"
                />
              </div>
            </div>
          </div>

          {/* Images */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Upload className="w-5 h-5" />
              Property Images
            </h3>

            {/* Existing Images */}
            {existingImages.length > 0 && (
              <div>
                <label className="admin-label">Current Images</label>
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                  {existingImages.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={image}
                        alt={`Property ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeExistingImage(index)}
                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => makeCoverExistingImage(index)}
                        className="absolute bottom-2 left-2 px-2 py-1 bg-blue-600 text-white rounded-md text-xs hover:bg-blue-700"
                        title="Make this the cover image"
                      >
                        Make Cover
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* New Images */}
            <div>
              <label className="admin-label">Add New Images</label>
              <input
                type="file"
                multiple
                accept="image/*"
                onChange={handleImageUpload}
                className="admin-input"
              />
              {formData.images.length > 0 && (
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-4">
                  {formData.images.map((image, index) => (
                    <div key={index} className="relative">
                      <img
                        src={URL.createObjectURL(image)}
                        alt={`New ${index + 1}`}
                        className="w-full h-32 object-cover rounded-lg"
                      />
                      <button
                        type="button"
                        onClick={() => removeImage(index)}
                        className="absolute top-2 right-2 p-1 bg-red-600 text-white rounded-full hover:bg-red-700"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button
                        type="button"
                        onClick={() => makeCoverNewImage(index)}
                        className="absolute bottom-2 left-2 px-2 py-1 bg-blue-600 text-white rounded-md text-xs hover:bg-blue-700"
                        title="Make this the cover image"
                      >
                        Make Cover
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Host Information */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Users className="w-5 h-5" />
              Host Information
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="admin-label">Host Name</label>
                <input
                  type="text"
                  name="host_name"
                  value={formData.host_name}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Response Rate (%)</label>
                <input
                  type="number"
                  name="host_response_rate"
                  value={formData.host_response_rate ?? ''}
                  onChange={handleInputChange}
                  className="admin-input"
                  min="0"
                  max="100"
                />
              </div>

              <div>
                <label className="admin-label">Response Time</label>
                <select
                  name="host_response_time"
                  value={formData.host_response_time}
                  onChange={handleInputChange}
                  className="admin-select"
                >
                  <option value="within an hour">Within an hour</option>
                  <option value="within a few hours">Within a few hours</option>
                  <option value="within a day">Within a day</option>
                  <option value="a few days or more">A few days or more</option>
                </select>
              </div>
            </div>

            <div>
              <label className="admin-label">Host Bio</label>
              <textarea
                name="host_bio"
                value={formData.host_bio}
                onChange={handleInputChange}
                rows={3}
                className="admin-textarea"
                placeholder="Tell guests about yourself..."
              />
            </div>

            <div>
              <label className="admin-label">Host Image</label>
              {existingHostImage && (
                <div className="mb-4">
                  <img
                    src={existingHostImage}
                    alt="Current host"
                    className="w-20 h-20 object-cover rounded-full"
                  />
                </div>
              )}
              <input
                type="file"
                accept="image/*"
                onChange={handleHostImageUpload}
                className="admin-input"
              />
              {formData.host_image && (
                <div className="mt-4">
                  <img
                    src={URL.createObjectURL(formData.host_image)}
                    alt="New host"
                    className="w-20 h-20 object-cover rounded-full"
                  />
                </div>
              )}
            </div>
          </div>

          {/* Amenities / Offers */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Star className="w-5 h-5" />
              {(() => {
                const s = (formData.section || 'apartment').toLowerCase()
                if (s.includes('boat')) return 'What this boat offers'
                if (s.includes('car') || s.includes('cars')) return 'What this car offers'
                if (s.includes('beach')) return 'What this beach house offers'
                if (s.includes('building')) return 'What this property offers'
                if (s.includes('furniture')) return 'Features'
                return 'What this place offers'
              })()}
            </h3>

            <div className="flex gap-2">
              <input
                type="text"
                value={newAmenity}
                onChange={(e) => setNewAmenity(e.target.value)}
                placeholder="Add amenity/offer..."
                className="admin-input flex-1"
                onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addAmenity())}
              />
              <button
                type="button"
                onClick={addAmenity}
                className="admin-button-primary"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {formData.amenities.map((amenity, index) => (
                <div
                  key={index}
                  className="flex items-center gap-2 bg-primary-100 text-primary-800 px-3 py-1 rounded-full text-sm"
                >
                  {amenity}
                  <button
                    type="button"
                    onClick={() => removeAmenity(index)}
                    className="text-primary-600 hover:text-primary-800"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          {/* House Rules */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              House Rules
            </h3>

            <div className="flex gap-2">
               <input
                 type="text"
                 value={newHouseRule}
                 onChange={(e) => setNewHouseRule(e.target.value)}
                 placeholder="Add house rule..."
                 className="admin-input flex-1"
                 onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addHouseRule())}
               />
               <button
                 type="button"
                 onClick={addHouseRule}
                 className="admin-button-primary"
               >
                 <Plus className="w-4 h-4" />
               </button>
             </div>

             <div className="space-y-2">
               {(formData.house_rules || []).map((rule, index) => (
                 <div
                   key={index}
                   className="flex items-center justify-between bg-gray-50 p-3 rounded-lg"
                 >
                   <span>{rule}</span>
                   <button
                     type="button"
                     onClick={() => removeHouseRule(index)}
                     className="text-red-600 hover:text-red-800"
                   >
                     <Trash2 className="w-4 h-4" />
                   </button>
                 </div>
               ))}
             </div>
          </div>

          {/* Booking Settings */}
          <div className="space-y-6">
            <h3 className="text-lg font-semibold text-gray-900 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Booking Settings
            </h3>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="admin-label">Check-in Time</label>
                <input
                  type="time"
                  name="check_in_time"
                  value={formData.check_in_time}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Check-out Time</label>
                <input
                  type="time"
                  name="check_out_time"
                  value={formData.check_out_time}
                  onChange={handleInputChange}
                  className="admin-input"
                />
              </div>

              <div>
                <label className="admin-label">Minimum Stay (nights)</label>
                <input
                  type="number"
                  name="minimum_stay"
                  value={formData.minimum_stay ?? ''}
                  onChange={handleInputChange}
                  className="admin-input"
                  min="1"
                />
              </div>

              <div>
                <label className="admin-label">Maximum Stay (nights)</label>
                <input
                  type="number"
                  name="maximum_stay"
                  value={formData.maximum_stay ?? ''}
                  onChange={handleInputChange}
                  className="admin-input"
                  min="1"
                />
              </div>

              <div>
                <label className="admin-label">Cancellation Policy</label>
                <select
                  name="cancellation_policy"
                  value={formData.cancellation_policy}
                  onChange={handleInputChange}
                  className="admin-select"
                >
                  <option value="flexible">Flexible</option>
                  <option value="moderate">Moderate</option>
                  <option value="strict">Strict</option>
                  <option value="super_strict_30">Super Strict 30</option>
                  <option value="super_strict_60">Super Strict 60</option>
                </select>
              </div>

              <div className="flex items-center">
                <input
                  type="checkbox"
                  name="instant_book"
                  checked={formData.instant_book}
                  onChange={handleInputChange}
                  className="mr-2"
                />
                <label className="admin-label mb-0">Enable Instant Book</label>
              </div>
            </div>
          </div>

          {/* Submit Buttons */}
          <div className="flex justify-end gap-4 pt-6 border-t">
            <button
              type="button"
              onClick={onClose}
              className="admin-button-secondary"
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="admin-button-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : property ? 'Update Property' : 'Create Property'}
            </button>
          </div>
        </form>
      </div>
    </div>,
    document.body
  )
}

export default PropertyForm