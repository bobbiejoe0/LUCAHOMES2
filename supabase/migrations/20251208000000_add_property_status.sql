-- Add property status field to properties table
-- Status can be: 'available', 'sold_out', 'booked'
-- Default status is 'available'

ALTER TABLE properties 
ADD COLUMN status VARCHAR(20) DEFAULT 'available' CHECK (status IN ('available', 'sold_out', 'booked'));

-- Update existing properties to have 'available' status
UPDATE properties SET status = 'available' WHERE status IS NULL;

-- Add index for better query performance
CREATE INDEX idx_properties_status ON properties(status);