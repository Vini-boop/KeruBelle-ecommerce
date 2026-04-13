-- Forgot Password System Migration
-- Adds password reset functionality with security features

-- Add new columns to users table for password reset
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS reset_token VARCHAR(255),
ADD COLUMN IF NOT EXISTS reset_expires TIMESTAMP,
ADD COLUMN IF NOT EXISTS reset_attempts INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS password_history TEXT[] DEFAULT '{}';

-- Create index for faster reset token lookups
CREATE INDEX IF NOT EXISTS idx_users_reset_token ON users(reset_token);

-- Add comment for documentation
COMMENT ON COLUMN users.reset_token IS 'Temporary password reset token';
COMMENT ON COLUMN users.reset_expires IS 'Token expiration timestamp (15 minutes from creation)';
COMMENT ON COLUMN users.reset_attempts IS 'Number of reset attempts (for rate limiting)';
COMMENT ON COLUMN users.password_history IS 'Array of last 3 password hashes (prevent reuse)';
