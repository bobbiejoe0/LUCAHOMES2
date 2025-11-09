/*
  # Add detailed property fields for Airbnb-like experience

  1. New Fields
    - `bedrooms` (integer) - Number of bedrooms
    - `bathrooms` (numeric) - Number of bathrooms (can be decimal like 1.5)
    - `max_guests` (integer) - Maximum number of guests
    - `area_sqft` (integer) - Property area in square feet
    - `amenities` (text[]) - Array of amenities
    - `house_rules` (text[]) - Array of house rules
    - `check_in_time` (text) - Check-in time
    - `check_out_time` (text) - Check-out time
    - `cancellation_policy` (text) - Cancellation policy
    - `host_name` (text) - Host name
    - `host_avatar` (text) - Host avatar URL
    - `host_response_rate` (integer) - Host response rate percentage
    - `host_response_time` (text) - Host response time
    - `instant_book` (boolean) - Whether instant booking is available
    - `images` (text[]) - Array of additional image URLs
    - `latitude` (numeric) - Property latitude
    - `longitude` (numeric) - Property longitude
    - `total_reviews` (integer) - Total number of reviews (already exists)
    - `rating` (numeric) - Average rating (already exists)
    
  2. Notes
    - These fields enhance the property listing experience
    - All fields are optional to maintain backward compatibility
    - Arrays are used for amenities, house rules, and images for flexibility
*/

-- Add detailed property fields
ALTER TABLE properties 
ADD COLUMN IF NOT EXISTS bedrooms integer,
ADD COLUMN IF NOT EXISTS bathrooms numeric,
ADD COLUMN IF NOT EXISTS max_guests integer,
ADD COLUMN IF NOT EXISTS area_sqft integer,
ADD COLUMN IF NOT EXISTS amenities text[],
ADD COLUMN IF NOT EXISTS house_rules text[],
ADD COLUMN IF NOT EXISTS check_in_time text DEFAULT '3:00 PM',
ADD COLUMN IF NOT EXISTS check_out_time text DEFAULT '11:00 AM',
ADD COLUMN IF NOT EXISTS cancellation_policy text DEFAULT 'Moderate',
ADD COLUMN IF NOT EXISTS host_name text,
ADD COLUMN IF NOT EXISTS host_avatar text,
ADD COLUMN IF NOT EXISTS host_response_rate integer DEFAULT 95,
ADD COLUMN IF NOT EXISTS host_response_time text DEFAULT 'within an hour',
ADD COLUMN IF NOT EXISTS instant_book boolean DEFAULT false,
ADD COLUMN IF NOT EXISTS images text[],
ADD COLUMN IF NOT EXISTS latitude numeric,
ADD COLUMN IF NOT EXISTS longitude numeric;

-- Add comments for documentation
COMMENT ON COLUMN properties.bedrooms IS 'Number of bedrooms';
COMMENT ON COLUMN properties.bathrooms IS 'Number of bathrooms (can be decimal like 1.5)';
COMMENT ON COLUMN properties.max_guests IS 'Maximum number of guests allowed';
COMMENT ON COLUMN properties.area_sqft IS 'Property area in square feet';
COMMENT ON COLUMN properties.amenities IS 'Array of property amenities';
COMMENT ON COLUMN properties.house_rules IS 'Array of house rules';
COMMENT ON COLUMN properties.check_in_time IS 'Check-in time';
COMMENT ON COLUMN properties.check_out_time IS 'Check-out time';
COMMENT ON COLUMN properties.cancellation_policy IS 'Cancellation policy type';
COMMENT ON COLUMN properties.host_name IS 'Property host name';
COMMENT ON COLUMN properties.host_avatar IS 'Host avatar image URL';
COMMENT ON COLUMN properties.host_response_rate IS 'Host response rate percentage';
COMMENT ON COLUMN properties.host_response_time IS 'Host typical response time';
COMMENT ON COLUMN properties.instant_book IS 'Whether instant booking is available';
COMMENT ON COLUMN properties.images IS 'Array of additional property image URLs';
COMMENT ON COLUMN properties.latitude IS 'Property latitude coordinate';
COMMENT ON COLUMN properties.longitude IS 'Property longitude coordinate';

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_properties_bedrooms ON properties(bedrooms);
CREATE INDEX IF NOT EXISTS idx_properties_max_guests ON properties(max_guests);
CREATE INDEX IF NOT EXISTS idx_properties_instant_book ON properties(instant_book);
CREATE INDEX IF NOT EXISTS idx_properties_location ON properties(latitude, longitude);