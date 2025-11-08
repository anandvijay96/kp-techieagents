-- Add role column to user table
-- This migration adds the role field to support RBAC

-- Add role column with default value
ALTER TABLE user ADD COLUMN role TEXT NOT NULL DEFAULT 'ENTERPRISE' CHECK(role IN ('ENGINEER', 'ENTERPRISE', 'ADMIN'));

-- Update existing users to ENGINEER role (for testing)
-- In production, you'd want to set this based on actual user data
UPDATE user SET role = 'ENGINEER' WHERE email LIKE '%engineer%' OR email LIKE '%test%';

-- Create index for faster role-based queries
CREATE INDEX IF NOT EXISTS idx_user_role ON user(role);
