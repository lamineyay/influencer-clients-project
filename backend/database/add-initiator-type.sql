
-- Add the column if it doesn't exist
ALTER TABLE collaborations 
ADD COLUMN IF NOT EXISTS initiator_type ENUM('influencer', 'client') DEFAULT 'influencer' 
AFTER message;

-- Set default value for existing rows (assume influencer-initiated for old records)
UPDATE collaborations 
SET initiator_type = 'influencer' 
WHERE initiator_type IS NULL;
