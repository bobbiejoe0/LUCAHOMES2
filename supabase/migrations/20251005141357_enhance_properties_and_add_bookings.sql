/*
  # Enhanced Properties Schema and Bookings System

  1. Enhanced Properties Table
    - Add multiple images support (JSON array)
    - Add more detailed property information
    - Add amenities, bedrooms, bathrooms, etc.
    
  2. New Bookings Table
    - `id` (uuid, primary key)
    - `property_id` (uuid, foreign key to properties)
    - `user_email` (text) - User's email
    - `user_name` (text) - User's name
    - `check_in_date` (date) - Check-in date
    - `check_out_date` (date) - Check-out date
    - `total_nights` (integer) - Number of nights
    - `total_amount` (numeric) - Total booking amount
    - `booking_status` (text) - pending, confirmed, cancelled
    - `payment_status` (text) - pending, completed, failed
    - `created_at` (timestamptz) - Booking creation time
    
  3. Security
    - Enable RLS on bookings table
    - Public can create bookings
    - Only authenticated users can view all bookings (admin)
*/

-- First, enhance the properties table
ALTER TABLE properties 
ADD COLUMN IF NOT EXISTS images text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS bedrooms integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS bathrooms integer DEFAULT 1,
ADD COLUMN IF NOT EXISTS max_guests integer DEFAULT 2,
ADD COLUMN IF NOT EXISTS amenities text[] DEFAULT '{}',
ADD COLUMN IF NOT EXISTS property_type text DEFAULT 'Standard',
ADD COLUMN IF NOT EXISTS area_sqft integer DEFAULT 0,
ADD COLUMN IF NOT EXISTS is_available boolean DEFAULT true;

-- Update existing properties to have their current image_url in the images array
UPDATE properties 
SET images = ARRAY[image_url] 
WHERE images = '{}' AND image_url IS NOT NULL AND image_url != '';

-- Create bookings table
CREATE TABLE IF NOT EXISTS bookings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_email text NOT NULL,
  user_name text NOT NULL,
  user_phone text,
  check_in_date date NOT NULL,
  check_out_date date NOT NULL,
  total_nights integer NOT NULL,
  total_amount numeric NOT NULL,
  booking_status text NOT NULL DEFAULT 'pending' CHECK (booking_status IN ('pending', 'confirmed', 'cancelled')),
  payment_status text NOT NULL DEFAULT 'pending' CHECK (payment_status IN ('pending', 'completed', 'failed')),
  special_requests text,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable RLS on bookings table
ALTER TABLE bookings ENABLE ROW LEVEL SECURITY;

-- Policies for bookings
CREATE POLICY "Anyone can create bookings"
  ON bookings FOR INSERT
  TO anon, authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can view all bookings"
  ON bookings FOR SELECT
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can update bookings"
  ON bookings FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete bookings"
  ON bookings FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_bookings_property_id ON bookings(property_id);
CREATE INDEX IF NOT EXISTS idx_bookings_user_email ON bookings(user_email);
CREATE INDEX IF NOT EXISTS idx_bookings_check_in_date ON bookings(check_in_date);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON bookings(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON bookings(booking_status, payment_status);

-- Create a function to calculate total nights
CREATE OR REPLACE FUNCTION calculate_total_nights(check_in date, check_out date)
RETURNS integer AS $$
BEGIN
  RETURN GREATEST(1, (check_out - check_in));
END;
$$ LANGUAGE plpgsql;

-- Create a trigger to automatically calculate total_nights
CREATE OR REPLACE FUNCTION update_booking_nights()
RETURNS TRIGGER AS $$
BEGIN
  NEW.total_nights = calculate_total_nights(NEW.check_in_date, NEW.check_out_date);
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_booking_nights
  BEFORE INSERT OR UPDATE ON bookings
  FOR EACH ROW
  EXECUTE FUNCTION update_booking_nights();