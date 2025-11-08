CREATE TABLE `agent_downloads` (
	`id` text PRIMARY KEY NOT NULL,
	`agent_id` text NOT NULL,
	`user_id` text,
	`ip_address` text,
	`user_agent` text,
	`downloaded_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `agent_metrics` (
	`id` text PRIMARY KEY NOT NULL,
	`agent_id` text NOT NULL,
	`downloads` integer DEFAULT 0,
	`views` integer DEFAULT 0,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `agent_metrics_agent_id_unique` ON `agent_metrics` (`agent_id`);--> statement-breakpoint
CREATE TABLE `agent_views` (
	`id` text PRIMARY KEY NOT NULL,
	`agent_id` text NOT NULL,
	`user_id` text,
	`ip_address` text,
	`referrer` text,
	`viewed_at` text NOT NULL
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`slug` text NOT NULL,
	`description` text,
	`icon` text NOT NULL,
	`color` text DEFAULT '#6366f1',
	`show_on_landing` integer DEFAULT false,
	`show_on_browse` integer DEFAULT true,
	`display_order` integer DEFAULT 0,
	`created_at` text NOT NULL,
	`updated_at` text NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `categories_name_unique` ON `categories` (`name`);--> statement-breakpoint
CREATE UNIQUE INDEX `categories_slug_unique` ON `categories` (`slug`);