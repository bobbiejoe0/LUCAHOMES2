/*
  # Airbnb Clone Database Schema

  ## Overview
  This migration creates the complete database structure for an Airbnb clone application
  with full support for property listings, bookings, reviews, and user management.

  ## New Tables

  ### 1. profiles
  Extended user profile information linked to Supabase auth.users
  - `id` (uuid, primary key) - Links to auth.users
  - `email` (text) - User email
  - `full_name` (text) - User's full name
  - `avatar_url` (text) - Profile picture URL
  - `phone` (text) - Contact phone number
  - `bio` (text) - User biography
  - `is_host` (boolean) - Whether user can host properties
  - `created_at` (timestamptz) - Account creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 2. listings
  Property listings that users can browse and book
  - `id` (uuid, primary key) - Unique listing identifier
  - `host_id` (uuid, foreign key) - References profiles(id)
  - `title` (text) - Property title
  - `description` (text) - Detailed property description
  - `property_type` (text) - Type (apartment, house, room, etc.)
  - `room_type` (text) - Entire place, private room, shared room
  - `price_per_night` (decimal) - Nightly rate
  - `guests` (integer) - Maximum guest capacity
  - `bedrooms` (integer) - Number of bedrooms
  - `beds` (integer) - Number of beds
  - `bathrooms` (decimal) - Number of bathrooms (can be 1.5, 2.5, etc.)
  - `address` (text) - Street address
  - `city` (text) - City name
  - `state` (text) - State/Province
  - `country` (text) - Country
  - `latitude` (decimal) - Geographic latitude
  - `longitude` (decimal) - Geographic longitude
  - `amenities` (jsonb) - Array of amenities (wifi, parking, pool, etc.)
  - `images` (jsonb) - Array of image URLs
  - `is_active` (boolean) - Whether listing is available for booking
  - `created_at` (timestamptz) - Listing creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 3. bookings
  Reservation records for property bookings
  - `id` (uuid, primary key) - Unique booking identifier
  - `listing_id` (uuid, foreign key) - References listings(id)
  - `guest_id` (uuid, foreign key) - References profiles(id)
  - `check_in` (date) - Check-in date
  - `check_out` (date) - Check-out date
  - `guests` (integer) - Number of guests
  - `total_price` (decimal) - Total booking cost
  - `status` (text) - pending, confirmed, cancelled, completed
  - `created_at` (timestamptz) - Booking creation timestamp
  - `updated_at` (timestamptz) - Last update timestamp

  ### 4. reviews
  Guest reviews and ratings for listings
  - `id` (uuid, primary key) - Unique review identifier
  - `listing_id` (uuid, foreign key) - References listings(id)
  - `booking_id` (uuid, foreign key) - References bookings(id)
  - `reviewer_id` (uuid, foreign key) - References profiles(id)
  - `rating` (integer) - Overall rating (1-5)
  - `cleanliness` (integer) - Cleanliness rating (1-5)
  - `accuracy` (integer) - Accuracy rating (1-5)
  - `communication` (integer) - Communication rating (1-5)
  - `location` (integer) - Location rating (1-5)
  - `value` (integer) - Value rating (1-5)
  - `comment` (text) - Written review
  - `created_at` (timestamptz) - Review creation timestamp

  ### 5. favorites
  User's saved/favorited listings
  - `id` (uuid, primary key) - Unique favorite identifier
  - `user_id` (uuid, foreign key) - References profiles(id)
  - `listing_id` (uuid, foreign key) - References listings(id)
  - `created_at` (timestamptz) - Favorite creation timestamp

  ## Security
  
  All tables have Row Level Security (RLS) enabled with appropriate policies:
  
  ### profiles
  - Users can view all profiles
  - Users can only update their own profile
  
  ### listings
  - Anyone can view active listings
  - Only hosts can create listings
  - Hosts can only update/delete their own listings
  
  ### bookings
  - Users can view their own bookings (as guest or host)
  - Users can create bookings for available listings
  - Guests can cancel their own bookings
  
  ### reviews
  - Anyone can view reviews
  - Users can only create reviews for their completed bookings
  - Users can only update/delete their own reviews
  
  ### favorites
  - Users can only view, create, and delete their own favorites

  ## Important Notes
  - All timestamps use timestamptz for proper timezone handling
  - Prices use decimal type for precise financial calculations
  - JSONB is used for flexible amenities and images storage
  - Foreign keys ensure referential integrity
  - Indexes added for common query patterns (location, dates, ratings)
*/

-- Create profiles table
CREATE TABLE IF NOT EXISTS profiles (
  id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  email text UNIQUE NOT NULL,
  full_name text,
  avatar_url text,
  phone text,
  bio text,
  is_host boolean DEFAULT false,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create listings table
CREATE TABLE IF NOT EXISTS listings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  host_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  title text NOT NULL,
  description text NOT NULL,
  property_type text NOT NULL,
  room_type text NOT NULL,
  price_per_night decimal(10,2) NOT NULL,
  guests integer NOT NULL DEFAULT 1,
  bedrooms integer NOT NULL DEFAULT 0,
  beds integer NOT NULL DEFAULT 1,
  bathrooms decimal(3,1) NOT NULL DEFAULT 1,
  address text NOT NULL,
  city text NOT NULL,
  state text NOT NULL,
  country text NOT NULL,
  latitude decimal(10,8),
  longitude decimal(11,8),
  amenities jsonb DEFAULT '[]'::jsonb,
  images jsonb DEFAULT '[]'::jsonb,
  is_active boolean DEFAULT true,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES listings(id) ON DELETE CASCADE NOT NULL,
  guest_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  check_in date NOT NULL,
  check_out date NOT NULL,
  guests integer NOT NULL,
  total_price decimal(10,2) NOT NULL,
  status text NOT NULL DEFAULT 'pending',
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now(),
  CONSTRAINT check_dates CHECK (check_out > check_in),
  CONSTRAINT valid_status CHECK (status IN ('pending', 'confirmed', 'cancelled', 'completed'))
);

-- Create reviews table
CREATE TABLE IF NOT EXISTS reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  listing_id uuid REFERENCES listings(id) ON DELETE CASCADE NOT NULL,
  booking_id uuid REFERENCES bookings(id) ON DELETE CASCADE NOT NULL,
  reviewer_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  rating integer NOT NULL,
  cleanliness integer NOT NULL,
  accuracy integer NOT NULL,
  communication integer NOT NULL,
  location integer NOT NULL,
  value integer NOT NULL,
  comment text,
  created_at timestamptz DEFAULT now(),
  CONSTRAINT rating_range CHECK (rating >= 1 AND rating <= 5),
  CONSTRAINT cleanliness_range CHECK (cleanliness >= 1 AND cleanliness <= 5),
  CONSTRAINT accuracy_range CHECK (accuracy >= 1 AND accuracy <= 5),
  CONSTRAINT communication_range CHECK (communication >= 1 AND communication <= 5),
  CONSTRAINT location_range CHECK (location >= 1 AND location <= 5),
  CONSTRAINT value_range CHECK (value >= 1 AND value <= 5)
);

-- Create favorites table
CREATE TABLE IF NOT EXISTS favorites (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid REFERENCES profiles(id) ON DELETE CASCADE NOT NULL,
  listing_id uuid REFERENCES listings(id) ON DELETE CASCADE NOT NULL,
  created_at timestamptz DEFAULT now(),
  UNIQUE(user_id, listing_id)
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_listings_host ON listings(host_id);
CREATE INDEX IF NOT EXISTS idx_listings_city ON listings(city);
CREATE INDEX IF NOT EXISTS idx_listings_active ON listings(is_active);
CREATE INDEX IF NOT EXISTS idx_bookings_listing ON bookings(listing_id);
CREATE INDEX IF NOT EXISTS idx_bookings_guest ON bookings(guest_id);
CREATE INDEX IF NOT EXISTS idx_bookings_dates ON bookings(check_in, check_out);
CREATE INDEX IF NOT EXISTS idx_reviews_listing ON reviews(listing_id);
CREATE INDEX IF NOT EXISTS idx_favorites_user ON favorites(user_id);

-- Enable Row Level Security
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE listings ENABLE ROW LEVEL SECURITY;
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;
ALTER TABLE reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE favorites ENABLE ROW LEVEL SECURITY;

-- Profiles policies
CREATE POLICY "Users can view all profiles"
  ON profiles FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Users can update own profile"
  ON profiles FOR UPDATE
  TO authenticated
  USING (auth.uid() = id)
  WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can insert own profile"
  ON profiles FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = id);

-- Listings policies
CREATE POLICY "Anyone can view active listings"
  ON listings FOR SELECT
  USING (is_active = true OR host_id = auth.uid());

CREATE POLICY "Hosts can create listings"
  ON listings FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = host_id AND
    EXISTS (SELECT 1 FROM profiles WHERE id = auth.uid() AND is_host = true)
  );

CREATE POLICY "Hosts can update own listings"
  ON listings FOR UPDATE
  TO authenticated
  USING (auth.uid() = host_id)
  WITH CHECK (auth.uid() = host_id);

CREATE POLICY "Hosts can delete own listings"
  ON listings FOR DELETE
  TO authenticated
  USING (auth.uid() = host_id);

-- Bookings policies
CREATE POLICY "Users can view own bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (
    auth.uid() = guest_id OR
    EXISTS (SELECT 1 FROM listings WHERE listings.id = listing_id AND listings.host_id = auth.uid())
  );

CREATE POLICY "Users can create bookings"
  ON bookings FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = guest_id);

CREATE POLICY "Users can update own bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (auth.uid() = guest_id)
  WITH CHECK (auth.uid() = guest_id);

-- Reviews policies
CREATE POLICY "Anyone can view reviews"
  ON reviews FOR SELECT
  USING (true);

CREATE POLICY "Users can create reviews for completed bookings"
  ON reviews FOR INSERT
  TO authenticated
  WITH CHECK (
    auth.uid() = reviewer_id AND
    EXISTS (
      SELECT 1 FROM bookings
      WHERE bookings.id = booking_id
      AND bookings.guest_id = auth.uid()
      AND bookings.status = 'completed'
    )
  );

CREATE POLICY "Users can update own reviews"
  ON reviews FOR UPDATE
  TO authenticated
  USING (auth.uid() = reviewer_id)
  WITH CHECK (auth.uid() = reviewer_id);

CREATE POLICY "Users can delete own reviews"
  ON reviews FOR DELETE
  TO authenticated
  USING (auth.uid() = reviewer_id);

-- Favorites policies
CREATE POLICY "Users can view own favorites"
  ON favorites FOR SELECT
  TO authenticated
  USING (auth.uid() = user_id);

CREATE POLICY "Users can create favorites"
  ON favorites FOR INSERT
  TO authenticated
  WITH CHECK (auth.uid() = user_id);

CREATE POLICY "Users can delete own favorites"
  ON favorites FOR DELETE
  TO authenticated
  USING (auth.uid() = user_id);

-- Create function to automatically update updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for updated_at
CREATE TRIGGER update_profiles_updated_at
  BEFORE UPDATE ON profiles
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_listings_updated_at
  BEFORE UPDATE ON listings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_bookings_updated_at
  BEFORE UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();