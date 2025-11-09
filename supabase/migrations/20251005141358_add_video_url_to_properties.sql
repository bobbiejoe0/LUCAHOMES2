/*
  # Add video_url field to properties table

  1. Changes
    - Add `video_url` (text, optional) - URL for property video
    
  2. Notes
    - This field is optional and can store YouTube, Vimeo, or direct video URLs
    - Videos will be displayed on the property detail page when available
*/

-- Add video_url column to properties table
ALTER TABLE properties 
ADD COLUMN IF NOT EXISTS video_url text;

-- Add comment for documentation
COMMENT ON COLUMN properties.video_url IS 'Optional URL for property video (YouTube, Vimeo, or direct video link)';