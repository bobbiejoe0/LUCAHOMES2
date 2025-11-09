import { createClient } from '@supabase/supabase-js';

const supabaseUrl = import.meta.env.VITE_SUPABASE_URL;
const supabaseAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY;

// Debug environment variables
console.log('Supabase URL:', supabaseUrl);
console.log('Supabase Key exists:', !!supabaseAnonKey);

if (!supabaseUrl || !supabaseAnonKey) {
  console.error('Missing environment variables:', {
    VITE_SUPABASE_URL: !!supabaseUrl,
    VITE_SUPABASE_ANON_KEY: !!supabaseAnonKey
  });
  throw new Error('Missing Supabase environment variables');
}

export const supabase = createClient(supabaseUrl, supabaseAnonKey, {
  auth: {
    autoRefreshToken: true,
    persistSession: true,
    detectSessionInUrl: false,
    flowType: 'implicit'
  }
});

export interface Property {
  id: string;
  title: string;
  description: string;
  category: 'Standard' | 'Apartment' | 'Boat' | 'Building & Selling' | 'Beach House' | 'Furniture';
  price_per_night: number;
  location: string;
  latitude?: number;
  longitude?: number;
  image_url: string;
  video_url?: string;
  images?: string[];
  section?: 'property' | 'car';
  whatsapp_number?: string;
  bedrooms?: number;
  bathrooms?: number;
  max_guests?: number;
  amenities?: string[];
  property_type?: string;
  area_sqft?: number;
  is_available?: boolean;
  status?: 'available' | 'unavailable' | 'maintenance';
  rating: number;
  total_reviews: number;
  created_at: string;
  updated_at: string;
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
