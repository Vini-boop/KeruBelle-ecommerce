-- Migration: Add password reset functionality to users table
-- Run this to add support for temporary passwords and password history

-- Add new columns to users table if they don't exist
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS password_history TEXT[],  -- Store last 3 hashed passwords
ADD COLUMN IF NOT EXISTS reset_token TEXT,         -- Temporary password reset token
ADD COLUMN IF NOT EXISTS reset_expires TIMESTAMP,  -- Token expiration time
ADD COLUMN IF NOT EXISTS reset_attempts INTEGER DEFAULT 0;  -- Track reset attempts

-- Create index for better performance on reset token lookups
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_token);

-- Add comment to document the columns
COMMENT ON COLUMN users.password_history IS 'Array of last 3 password hashes to prevent reuse';
COMMENT ON COLUMN users.reset_token IS 'Temporary token for password reset (stores hashed temp password)';
COMMENT ON COLUMN users.reset_expires IS 'Expiration timestamp for reset token (15 minutes from creation)';
COMMENT ON COLUMN users.reset_attempts IS 'Number of failed reset attempts (max 5 per hour)';
