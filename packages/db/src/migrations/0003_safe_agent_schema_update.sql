-- Safe migration to add new columns to agents table
-- Handles existing data by providing defaults

PRAGMA foreign_keys=OFF;

-- Create new table with all columns
CREATE TABLE `__new_agents` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`tagline` text NOT NULL DEFAULT 'AI Agent',
	`description` text NOT NULL,
	`summary` text NOT NULL,
	`category_id` text,
	`pricing_model` text DEFAULT 'free' NOT NULL,
	`price` integer DEFAULT 0 NOT NULL,
	`free_trial_days` integer,
	`license_name` text DEFAULT 'MIT' NOT NULL,
	`version` text DEFAULT '1.0.0' NOT NULL,
	`supported_platforms` text DEFAULT '[]',
	`programming_languages` text DEFAULT '[]',
	`frameworks` text DEFAULT '[]',
	`api_integrations` text DEFAULT '[]',
	`system_requirements` text,
	`logo_url` text,
	`screenshots` text DEFAULT '[]',
	`demo_video_url` text,
	`documentation_url` text,
	`github_url` text,
	`purchase_url` text,
	`storage_key` text,
	`key_features` text DEFAULT '[]' NOT NULL,
	`use_cases` text DEFAULT '[]' NOT NULL,
	`limitations` text,
	`roadmap` text,
	`support_email` text NOT NULL DEFAULT 'support@example.com',
	`community_url` text,
	`support_level` text DEFAULT 'community' NOT NULL,
	`documentation_quality` text DEFAULT 'basic',
	`update_frequency` text DEFAULT 'monthly',
	`gdpr_compliant` integer DEFAULT 0,
	`soc2_certified` integer DEFAULT 0,
	`data_storage_location` text,
	`privacy_policy_url` text,
	`terms_of_service_url` text,
	`security_measures` text,
	`seo_title` text,
	`seo_description` text,
	`keywords` text DEFAULT '[]',
	`tags` text DEFAULT '[]' NOT NULL,
	`target_audience` text,
	`visibility` text DEFAULT 'draft' NOT NULL,
	`approval_status` text DEFAULT 'pending',
	`rejection_reason` text,
	`published` integer DEFAULT 0 NOT NULL,
	`author_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`author_id`) REFERENCES `user_profile`(`id`) ON UPDATE no action ON DELETE cascade
);

-- Copy existing data with defaults for new columns
INSERT INTO `__new_agents`(
	id, name, tagline, description, summary, 
	price, tags, github_url, purchase_url, storage_key,
	author_id, published, created_at, updated_at,
	-- New columns will use defaults
	category_id, pricing_model, free_trial_days, license_name, version,
	supported_platforms, programming_languages, frameworks, api_integrations,
	logo_url, screenshots, documentation_url,
	key_features, use_cases, support_email, support_level,
	gdpr_compliant, soc2_certified, keywords, visibility, approval_status
)
SELECT 
	id, name, 
	'AI Agent' as tagline, -- Default tagline for existing agents
	description, summary,
	price, tags, github_url, purchase_url, storage_key,
	author_id, published, created_at, updated_at,
	-- Defaults for new columns
	NULL as category_id,
	'free' as pricing_model,
	NULL as free_trial_days,
	COALESCE(license_name, 'MIT') as license_name,
	'1.0.0' as version,
	'[]' as supported_platforms,
	'[]' as programming_languages,
	'[]' as frameworks,
	'[]' as api_integrations,
	NULL as logo_url,
	'[]' as screenshots,
	NULL as documentation_url,
	'[]' as key_features,
	'[]' as use_cases,
	'support@example.com' as support_email,
	'community' as support_level,
	0 as gdpr_compliant,
	0 as soc2_certified,
	'[]' as keywords,
	'draft' as visibility,
	'pending' as approval_status
FROM `agents`;

-- Drop old table
DROP TABLE `agents`;

-- Rename new table
ALTER TABLE `__new_agents` RENAME TO `agents`;

-- Recreate indexes
CREATE INDEX `agent_name_idx` ON `agents` (`name`);
CREATE INDEX `agent_author_idx` ON `agents` (`author_id`);
CREATE INDEX `agent_published_idx` ON `agents` (`published`);

PRAGMA foreign_keys=ON;
