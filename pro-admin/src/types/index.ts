export interface Property {
  id: string
  title: string
  description: string
  price: number
  image_url?: string
  display_price?: number
  display_price_label?: 'night' | 'day' | 'full'
  // Section now supports predefined categories used in admin UI
  section?: 'apartment' | 'boat' | 'beach house' | 'building and selling' | 'furniture' | 'cars'
  location: string
  whatsapp_number?: string
  latitude?: number
  longitude?: number
  bedrooms: number
  bathrooms: number
  area: number
  land_dimensions?: string
  // Property type is a free-form string generated from selected section
  property_type: string
  status: 'available' | 'booked' | 'maintenance'
  images: string[]
  video_url?: string
  amenities: string[]
  host_name: string
  host_image?: string
  host_bio?: string
  host_response_rate?: number
  host_response_time?: string
  house_rules?: string[]
  cancellation_policy?: string
  check_in_time?: string
  check_out_time?: string
  minimum_stay?: number
  maximum_stay?: number
  instant_book?: boolean
  reviews: Review[]
  average_rating: number
  total_reviews: number
  created_at: string
  updated_at: string
  // Optional fees
  cleaning_fee?: number
  service_fee?: number
}

export interface Review {
  id: string
  property_id: string
  guest_name: string
  guest_email?: string
  guest_image?: string
  rating: number
  comment: string
  response?: string
  response_date?: string
  date: string
  verified?: boolean
  helpful_count?: number
  created_at: string
  updated_at: string
}

export interface PropertyFormData {
  title: string
  description: string
  price: number
  display_price_label: 'night' | 'day' | 'full'
  section: 'apartment' | 'boat' | 'beach house' | 'building and selling' | 'furniture' | 'cars'
  location: string
  whatsapp_number?: string
  latitude?: number
  longitude?: number
  bedrooms: number
  bathrooms: number
  area: number
  land_dimensions?: string
  area_mode?: 'sqft' | 'dimensions'
  // Property type list depends on selected section; store as string
  property_type: string
  status: 'available' | 'booked' | 'maintenance'
  images: File[]
  video_url: string
  amenities: string[]
  host_name: string
  host_image?: File
  host_bio: string
  host_response_rate: number
  host_response_time: string
  house_rules: string[]
  cancellation_policy: string
  check_in_time: string
  check_out_time: string
  minimum_stay: number
  maximum_stay: number
  instant_book: boolean
  // Optional fees (editable, not required)
  cleaning_fee?: number
  service_fee?: number
}

export interface ReviewFormData {
  property_id: string
  guest_name: string
  guest_email?: string
  guest_image?: File | null
  rating: number
  comment: string
  review_date?: string
  host_response?: string
  response_date?: string
  verified: boolean
  helpful_count: number
}