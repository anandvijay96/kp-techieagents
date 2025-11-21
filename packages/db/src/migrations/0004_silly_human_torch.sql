PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_agents` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`tagline` text NOT NULL,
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
	`support_email` text NOT NULL,
	`community_url` text,
	`support_level` text DEFAULT 'community' NOT NULL,
	`documentation_quality` text DEFAULT 'basic',
	`update_frequency` text DEFAULT 'monthly',
	`gdpr_compliant` integer DEFAULT false,
	`soc2_certified` integer DEFAULT false,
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
	`published` integer DEFAULT false NOT NULL,
	`author_id` text NOT NULL,
	`created_at` integer NOT NULL,
	`updated_at` integer NOT NULL,
	FOREIGN KEY (`category_id`) REFERENCES `categories`(`id`) ON UPDATE no action ON DELETE set null,
	FOREIGN KEY (`author_id`) REFERENCES `user_profile`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
INSERT INTO `__new_agents`("id", "name", "tagline", "description", "summary", "category_id", "pricing_model", "price", "free_trial_days", "license_name", "version", "supported_platforms", "programming_languages", "frameworks", "api_integrations", "system_requirements", "logo_url", "screenshots", "demo_video_url", "documentation_url", "github_url", "purchase_url", "storage_key", "key_features", "use_cases", "limitations", "roadmap", "support_email", "community_url", "support_level", "documentation_quality", "update_frequency", "gdpr_compliant", "soc2_certified", "data_storage_location", "privacy_policy_url", "terms_of_service_url", "security_measures", "seo_title", "seo_description", "keywords", "tags", "target_audience", "visibility", "approval_status", "rejection_reason", "published", "author_id", "created_at", "updated_at") SELECT "id", "name", "tagline", "description", "summary", "category_id", "pricing_model", "price", "free_trial_days", "license_name", "version", "supported_platforms", "programming_languages", "frameworks", "api_integrations", "system_requirements", "logo_url", "screenshots", "demo_video_url", "documentation_url", "github_url", "purchase_url", "storage_key", "key_features", "use_cases", "limitations", "roadmap", "support_email", "community_url", "support_level", "documentation_quality", "update_frequency", "gdpr_compliant", "soc2_certified", "data_storage_location", "privacy_policy_url", "terms_of_service_url", "security_measures", "seo_title", "seo_description", "keywords", "tags", "target_audience", "visibility", "approval_status", "rejection_reason", "published", "author_id", "created_at", "updated_at" FROM `agents`;--> statement-breakpoint
DROP TABLE `agents`;--> statement-breakpoint
ALTER TABLE `__new_agents` RENAME TO `agents`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `agent_name_idx` ON `agents` (`name`);--> statement-breakpoint
CREATE INDEX `agent_author_idx` ON `agents` (`author_id`);--> statement-breakpoint
CREATE INDEX `agent_published_idx` ON `agents` (`published`);