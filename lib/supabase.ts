import { createClient } from '@supabase/supabase-js';

// Safe fallbacks to avoid crashing when env vars are absent in production.
const supabaseUrl = import.meta.env.VITE_SUPABASE_URL || 'https://invalid.supabase.local';
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY || 'invalid-anon-key';

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'implicit'
  },
  global: {
    headers: {
      'X-Client-Info': 'luca-homes-app'
    }
  }
});

export interface Property {
  id: string;
  title: string;
  description: string;
  category: 'Apartment' | 'Boat' | 'Building & Selling' | 'Beach House' | 'Furniture';
  price_per_night: number;
  location: string;
  image_url: string;
  video_url?: string;
  rating: number;
  total_reviews: number;
  created_at: string;
  updated_at: string;
  status?: 'available' | 'sold_out' | 'booked';
  // New detailed fields
  section?: 'property' | 'car';
  whatsapp_number?: string;
  bedrooms?: number;
  bathrooms?: number;
  max_guests?: number;
  area_sqft?: number;
  amenities?: string[];
  house_rules?: string[];
  check_in_time?: string;
  check_out_time?: string;
  cancellation_policy?: string;
  host_name?: string;
  host_avatar?: string;
  host_response_rate?: number;
  host_response_time?: string;
  instant_book?: boolean;
  images?: string[];
  latitude?: number;
  longitude?: number;
}

export interface Booking {
  id: string;
  property_id: string;
  user_email: string;
  user_name: string;
  user_phone?: string;
  check_in_date: string;
  check_out_date: string;
  total_nights: number;
  total_amount: number;
  booking_status: 'pending' | 'confirmed' | 'cancelled';
  payment_status: 'pending' | 'completed' | 'failed';
  special_requests?: string;
  created_at: string;
  updated_at: string;
}
