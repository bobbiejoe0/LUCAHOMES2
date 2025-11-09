/*
  # Create LUCA HOMES Properties Schema

  1. New Tables
    - `properties`
      - `id` (uuid, primary key)
      - `title` (text) - Property name
      - `description` (text) - Property description
      - `category` (text) - Category: Apartment, Boat, Building & Selling, Beach House, Furniture
      - `price_per_night` (numeric) - Price per night
      - `location` (text) - Property location
      - `image_url` (text) - Main property image
      - `rating` (numeric) - Average rating (0-5)
      - `total_reviews` (integer) - Number of reviews
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Update timestamp
      
  2. Security
    - Enable RLS on `properties` table
    - Add policy for public read access (anyone can view properties)
    - Add policy for authenticated users to insert/update/delete (admin access)
    
  3. Notes
    - Categories: Apartment, Boat, Building & Selling, Beach House, Furniture
    - Public users can view all properties
    - Only authenticated users can manage properties (admin panel)
*/

CREATE TABLE IF NOT EXISTS properties (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text NOT NULL,
  category text NOT NULL CHECK (category IN ('Apartment', 'Boat', 'Building & Selling', 'Beach House', 'Furniture')),
  price_per_night numeric NOT NULL DEFAULT 0,
  location text NOT NULL,
  image_url text NOT NULL,
  rating numeric DEFAULT 0 CHECK (rating >= 0 AND rating <= 5),
  total_reviews integer DEFAULT 0,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE properties ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can view properties"
  ON properties FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert properties"
  ON properties FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update properties"
  ON properties FOR UPDATE
  TO authenticated
  USING (true)
  WITH CHECK (true);

CREATE POLICY "Authenticated users can delete properties"
  ON properties FOR DELETE
  TO authenticated
  USING (true);

-- Create index for faster category queries
CREATE INDEX IF NOT EXISTS idx_properties_category ON properties(category);
CREATE INDEX IF NOT EXISTS idx_properties_created_at ON properties(created_at DESC);