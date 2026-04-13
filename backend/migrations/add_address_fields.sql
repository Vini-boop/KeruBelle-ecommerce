
-- Add new columns
ALTER TABLE addresses 
ADD COLUMN IF NOT EXISTS area VARCHAR(100),
ADD COLUMN IF NOT EXISTS street_address TEXT,
ADD COLUMN IF NOT EXISTS landmark VARCHAR(200);

-- Update existing addresses to have default values (optional)
UPDATE addresses 
SET area = 'Select Area', 
    street_address = address 
WHERE street_address IS NULL;

-- Create index for faster area-based queries
CREATE INDEX IF NOT EXISTS idx_addresses_area ON addresses(area);
