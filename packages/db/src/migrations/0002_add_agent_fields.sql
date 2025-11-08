-- Add new fields to agents table for enhanced form
-- This migration adds columns one by one to avoid conflicts

-- Basic Information
ALTER TABLE agents ADD COLUMN tagline TEXT NOT NULL DEFAULT 'AI Agent';
ALTER TABLE agents ADD COLUMN category_id TEXT;

-- Pricing & Licensing  
ALTER TABLE agents ADD COLUMN pricing_model TEXT NOT NULL DEFAULT 'free';
ALTER TABLE agents ADD COLUMN free_trial_days INTEGER;
ALTER TABLE agents ADD COLUMN version TEXT NOT NULL DEFAULT '1.0.0';

-- Update existing license_name to have default
UPDATE agents SET license_name = 'MIT' WHERE license_name IS NULL;

-- Technical Details
ALTER TABLE agents ADD COLUMN supported_platforms TEXT DEFAULT '[]';
ALTER TABLE agents ADD COLUMN programming_languages TEXT DEFAULT '[]';
ALTER TABLE agents ADD COLUMN frameworks TEXT DEFAULT '[]';
ALTER TABLE agents ADD COLUMN api_integrations TEXT DEFAULT '[]';
ALTER TABLE agents ADD COLUMN system_requirements TEXT;

-- Media & Assets
ALTER TABLE agents ADD COLUMN logo_url TEXT;
ALTER TABLE agents ADD COLUMN screenshots TEXT DEFAULT '[]';
ALTER TABLE agents ADD COLUMN demo_video_url TEXT;
ALTER TABLE agents ADD COLUMN documentation_url TEXT;

-- Features & Use Cases
ALTER TABLE agents ADD COLUMN key_features TEXT NOT NULL DEFAULT '[]';
ALTER TABLE agents ADD COLUMN use_cases TEXT NOT NULL DEFAULT '[]';
ALTER TABLE agents ADD COLUMN limitations TEXT;
ALTER TABLE agents ADD COLUMN roadmap TEXT;

-- Support & Documentation
ALTER TABLE agents ADD COLUMN support_email TEXT NOT NULL DEFAULT 'support@example.com';
ALTER TABLE agents ADD COLUMN community_url TEXT;
ALTER TABLE agents ADD COLUMN support_level TEXT NOT NULL DEFAULT 'community';
ALTER TABLE agents ADD COLUMN documentation_quality TEXT DEFAULT 'basic';
ALTER TABLE agents ADD COLUMN update_frequency TEXT DEFAULT 'monthly';

-- Compliance & Security
ALTER TABLE agents ADD COLUMN gdpr_compliant INTEGER DEFAULT 0;
ALTER TABLE agents ADD COLUMN soc2_certified INTEGER DEFAULT 0;
ALTER TABLE agents ADD COLUMN data_storage_location TEXT;
ALTER TABLE agents ADD COLUMN privacy_policy_url TEXT;
ALTER TABLE agents ADD COLUMN terms_of_service_url TEXT;
ALTER TABLE agents ADD COLUMN security_measures TEXT;

-- SEO & Discovery
ALTER TABLE agents ADD COLUMN seo_title TEXT;
ALTER TABLE agents ADD COLUMN seo_description TEXT;
ALTER TABLE agents ADD COLUMN keywords TEXT DEFAULT '[]';
ALTER TABLE agents ADD COLUMN target_audience TEXT;

-- Admin & Moderation
ALTER TABLE agents ADD COLUMN visibility TEXT NOT NULL DEFAULT 'draft';
ALTER TABLE agents ADD COLUMN approval_status TEXT DEFAULT 'pending';
ALTER TABLE agents ADD COLUMN rejection_reason TEXT;
