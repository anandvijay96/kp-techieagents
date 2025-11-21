import { jsonb, pgEnum, pgTable, text, timestamp } from "drizzle-orm/pg-core";
import { user } from "./user";

export const auditActionEnum = pgEnum("audit_action", [
	// User actions
	"USER_LOGIN",
	"USER_LOGOUT",
	"USER_REGISTER",
	"USER_ROLE_CHANGED",

	// Agent actions
	"AGENT_CREATED",
	"AGENT_UPDATED",
	"AGENT_DELETED",
	"AGENT_APPROVED",
	"AGENT_REJECTED",
	"AGENT_PUBLISHED",
	"AGENT_UNPUBLISHED",

	// Admin actions
	"CATEGORY_CREATED",
	"CATEGORY_UPDATED",
	"CATEGORY_DELETED",
	"SETTINGS_UPDATED",

	// Downloads & Views
	"AGENT_DOWNLOADED",
	"AGENT_VIEWED",
]);

export const auditLogs = pgTable("audit_logs", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	action: auditActionEnum("action").notNull(),
	userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
	targetId: text("target_id"), // ID of the affected resource (agent, category, etc.)
	targetType: text("target_type"), // Type of affected resource (agent, category, user, etc.)
	metadata: jsonb("metadata"), // Additional data about the action
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	createdAt: timestamp("created_at").notNull().defaultNow(),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
