import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";
import { relations } from "drizzle-orm";
import { user as authUser } from "./auth";
import { sql } from "drizzle-orm";

/**
 * Extended user profile table
 * Extends Better-Auth's base user table with application-specific fields
 * Links to auth.user via email (unique identifier)
 */
export const userProfile = sqliteTable("user_profile", {
	id: text("id").primaryKey().$defaultFn(() => crypto.randomUUID()),
	userId: text("user_id")
		.notNull()
		.unique()
		.references(() => authUser.id, { onDelete: "cascade" }),
	role: text("role", { enum: ["ENGINEER", "ENTERPRISE"] }).notNull(),
	displayName: text("display_name").notNull(),
	bio: text("bio"),
	mfaEnabled: integer("mfa_enabled", { mode: "boolean" }).notNull().default(false),
	createdAt: integer("created_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
	updatedAt: integer("updated_at", { mode: "timestamp" }).notNull().$defaultFn(() => new Date()),
});

/**
 * Relations for user profile
 */
export const userProfileRelations = relations(userProfile, ({ one, many }) => ({
	authUser: one(authUser, {
		fields: [userProfile.userId],
		references: [authUser.id],
	}),
	agents: many("agents" as any), // Will be properly typed when agents schema is imported
}));
