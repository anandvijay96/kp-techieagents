/**
 * Categories Schema
 * Manages agent categories for organization and browsing
 */

import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

/**
 * Categories Table
 * Stores agent categories that can be displayed on landing page and browse page
 */
export const categories = sqliteTable("categories", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	name: text("name").notNull().unique(), // Category name (e.g., "Analytics", "Content")
	slug: text("slug").notNull().unique(), // URL-friendly slug (e.g., "analytics", "content")
	description: text("description"), // Category description
	icon: text("icon").notNull(), // Lucide icon name (e.g., "BarChart3", "MessageSquare")
	color: text("color").default("#6366f1"), // Hex color for category badge
	
	// Display settings
	showOnLanding: integer("show_on_landing", { mode: "boolean" }).default(false), // Show on landing page
	showOnBrowse: integer("show_on_browse", { mode: "boolean" }).default(true), // Show on browse page
	displayOrder: integer("display_order").default(0), // Order for display (lower = first)
	
	// Timestamps
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

/**
 * Agent Metrics Table
 * Tracks performance metrics for each agent
 */
export const agentMetrics = sqliteTable("agent_metrics", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	agentId: text("agent_id")
		.notNull()
		.unique(),
	
	// Metrics
	downloads: integer("downloads").default(0),
	views: integer("views").default(0),
	
	// Timestamps
	createdAt: text("created_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
	updatedAt: text("updated_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

/**
 * Agent Downloads Table
 * Tracks individual download events
 */
export const agentDownloads = sqliteTable("agent_downloads", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	agentId: text("agent_id").notNull(),
	userId: text("user_id"), // Can be null for anonymous downloads
	
	// Download metadata
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	
	// Timestamp
	downloadedAt: text("downloaded_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});

/**
 * Agent Views Table
 * Tracks detail page views
 */
export const agentViews = sqliteTable("agent_views", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	agentId: text("agent_id").notNull(),
	userId: text("user_id"), // Can be null for anonymous views
	
	// View metadata
	ipAddress: text("ip_address"),
	referrer: text("referrer"), // Where did the user come from?
	
	// Timestamp
	viewedAt: text("viewed_at")
		.notNull()
		.$defaultFn(() => new Date().toISOString()),
});
