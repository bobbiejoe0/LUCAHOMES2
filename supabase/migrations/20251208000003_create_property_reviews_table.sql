/*
  # Create Property Reviews Table

  1. New Tables
    - `property_reviews`
      - `id` (uuid, primary key)
      - `property_id` (uuid, foreign key to properties)
      - `user_name` (text) - Name of the reviewer
      - `user_email` (text) - Email of the reviewer
      - `rating` (integer) - Rating from 1-5
      - `comment` (text) - Review comment
      - `verified` (boolean) - Whether the review is verified
      - `helpful_count` (integer) - Number of helpful votes
      - `host_response` (text) - Host response to the review
      - `response_date` (timestamptz) - Date of host response
      - `review_date` (timestamptz) - Date of the review
      - `created_at` (timestamptz) - Creation timestamp
      - `updated_at` (timestamptz) - Update timestamp
      
  2. Security
    - Enable RLS on `property_reviews` table
    - Add policy for public read access
    - Add policy for authenticated users to manage reviews
    
  3. Indexes
    - Add index on property_id for faster lookups
    - Add index on rating for filtering
*/

CREATE TABLE IF NOT EXISTS property_reviews (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  property_id uuid NOT NULL REFERENCES properties(id) ON DELETE CASCADE,
  user_name text NOT NULL,
  user_email text NOT NULL,
  rating integer NOT NULL CHECK (rating >= 1 AND rating <= 5),
  comment text NOT NULL,
  verified boolean DEFAULT false,
  helpful_count integer DEFAULT 0,
  host_response text,
  response_date timestamptz,
  review_date timestamptz DEFAULT now(),
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- Enable Row Level Security
ALTER TABLE property_reviews ENABLE ROW LEVEL SECURITY;

-- Create policies
CREATE POLICY "Anyone can view property reviews"
  ON property_reviews FOR SELECT
  TO anon, authenticated
  USING (true);

CREATE POLICY "Authenticated users can insert property reviews"
  ON property_reviews FOR INSERT
  TO authenticated
  WITH CHECK (true);

CREATE POLICY "Authenticated users can update property reviews"
  ON property_reviews FOR UPDATE
  TO authenticated
  USING (true);

CREATE POLICY "Authenticated users can delete property reviews"
  ON property_reviews FOR DELETE
  TO authenticated
  USING (true);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_property_reviews_property_id ON property_reviews(property_id);
CREATE INDEX IF NOT EXISTS idx_property_reviews_rating ON property_reviews(rating);
CREATE INDEX IF NOT EXISTS idx_property_reviews_created_at ON property_reviews(created_at);

-- Create a function to update the updated_at timestamp
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = now();
    RETURN NEW;
END;
$$ language 'plpgsql';

-- Create trigger to automatically update updated_at
CREATE TRIGGER update_property_reviews_updated_at
    BEFORE UPDATE ON property_reviews
    FOR EACH ROW
    EXECUTE FUNCTION update_updated_at_column();