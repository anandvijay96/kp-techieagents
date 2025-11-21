import { relations, sql } from "drizzle-orm";
import { index, integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { categories } from "./categories";
import { userProfile } from "./users";

/**
 * AI Agent listings table
 * Represents a single AI agent in the marketplace
 */
export const agents = sqliteTable(
	"agents",
	{
		id: text("id")
			.primaryKey()
			.$defaultFn(() => crypto.randomUUID()),

		// Basic Information
		name: text("name").notNull(),
		tagline: text("tagline").notNull(), // 50 char pitch
		description: text("description").notNull(),
		summary: text("summary").notNull(),
		categoryId: text("category_id").references(() => categories.id, {
			onDelete: "set null",
		}),

		// Pricing & Licensing
		pricingModel: text("pricing_model").notNull().default("free"), // free, freemium, paid, enterprise
		price: integer("price").notNull().default(0), // Price in cents (0 = free)
		freeTrialDays: integer("free_trial_days"),
		licenseName: text("license_name").notNull().default("MIT"),
		version: text("version").notNull().default("1.0.0"),

		// Technical Details
		supportedPlatforms: text("supported_platforms", { mode: "json" })
			.$type<string[]>()
			.default(sql`'[]'`),
		programmingLanguages: text("programming_languages", { mode: "json" })
			.$type<string[]>()
			.default(sql`'[]'`),
		frameworks: text("frameworks", { mode: "json" })
			.$type<string[]>()
			.default(sql`'[]'`),
		apiIntegrations: text("api_integrations", { mode: "json" })
			.$type<string[]>()
			.default(sql`'[]'`),
		systemRequirements: text("system_requirements"),

		// Media & Assets
		logoUrl: text("logo_url"),
		screenshots: text("screenshots", { mode: "json" })
			.$type<string[]>()
			.default(sql`'[]'`),
		demoVideoUrl: text("demo_video_url"),
		documentationUrl: text("documentation_url"),
		githubUrl: text("github_url"),
		purchaseUrl: text("purchase_url"), // External purchase link for paid agents
		storageKey: text("storage_key"), // MinIO object key for ZIP file

		// Features & Use Cases
		keyFeatures: text("key_features", { mode: "json" })
			.$type<string[]>()
			.notNull()
			.default(sql`'[]'`),
		useCases: text("use_cases", { mode: "json" })
			.$type<string[]>()
			.notNull()
			.default(sql`'[]'`),
		limitations: text("limitations"),
		roadmap: text("roadmap"),

		// Support & Documentation
		supportEmail: text("support_email").notNull(),
		communityUrl: text("community_url"),
		supportLevel: text("support_level").notNull().default("community"), // community, email, priority, enterprise
		documentationQuality: text("documentation_quality").default("basic"),
		updateFrequency: text("update_frequency").default("monthly"),

		// Compliance & Security
		gdprCompliant: integer("gdpr_compliant", { mode: "boolean" }).default(
			false,
		),
		soc2Certified: integer("soc2_certified", { mode: "boolean" }).default(
			false,
		),
		dataStorageLocation: text("data_storage_location"),
		privacyPolicyUrl: text("privacy_policy_url"),
		termsOfServiceUrl: text("terms_of_service_url"),
		securityMeasures: text("security_measures"),

		// SEO & Discovery
		seoTitle: text("seo_title"),
		seoDescription: text("seo_description"),
		keywords: text("keywords", { mode: "json" })
			.$type<string[]>()
			.default(sql`'[]'`),
		tags: text("tags", { mode: "json" })
			.notNull()
			.$type<string[]>()
			.default(sql`'[]'`),
		targetAudience: text("target_audience"),

		// Admin & Moderation
		visibility: text("visibility").notNull().default("draft"), // draft, pending, published, rejected
		approvalStatus: text("approval_status").default("pending"),
		rejectionReason: text("rejection_reason"),
		published: integer("published", { mode: "boolean" })
			.notNull()
			.default(false),

		// Metadata
		authorId: text("author_id")
			.notNull()
			.references(() => userProfile.id, { onDelete: "cascade" }),
		createdAt: integer("created_at", { mode: "timestamp" })
			.notNull()
			.$defaultFn(() => new Date()),
		updatedAt: integer("updated_at", { mode: "timestamp" })
			.notNull()
			.$defaultFn(() => new Date()),
	},
	(table) => ({
		// Indexes for efficient search and filtering
		nameIdx: index("agent_name_idx").on(table.name),
		authorIdx: index("agent_author_idx").on(table.authorId),
		publishedIdx: index("agent_published_idx").on(table.published),
	}),
);

/**
 * Media files (screenshots, demo videos) for agents
 */
export const media = sqliteTable("media", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	type: text("type", { enum: ["IMAGE", "VIDEO"] }).notNull(),
	storageKey: text("storage_key").notNull(), // MinIO object key
	altText: text("alt_text").notNull(),
	order: integer("order").notNull().default(0), // Display order
	agentId: text("agent_id")
		.notNull()
		.references(() => agents.id, { onDelete: "cascade" }),
	createdAt: integer("created_at", { mode: "timestamp" })
		.notNull()
		.$defaultFn(() => new Date()),
});

/**
 * Relations for agents
 */
export const agentRelations = relations(agents, ({ one, many }) => ({
	author: one(userProfile, {
		fields: [agents.authorId],
		references: [userProfile.id],
	}),
	media: many(media),
}));

/**
 * Relations for media
 */
export const mediaRelations = relations(media, ({ one }) => ({
	agent: one(agents, {
		fields: [media.agentId],
		references: [agents.id],
	}),
}));
