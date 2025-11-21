import { integer, sqliteTable, text } from "drizzle-orm/sqlite-core";
import { user } from "./auth";

export const auditLogs = sqliteTable("audit_logs", {
	id: text("id")
		.primaryKey()
		.$defaultFn(() => crypto.randomUUID()),
	action: text("action").notNull(), // USER_LOGIN, AGENT_CREATED, AGENT_APPROVED, etc.
	userId: text("user_id").references(() => user.id, { onDelete: "set null" }),
	targetId: text("target_id"), // ID of affected resource (agent, category, etc.)
	targetType: text("target_type"), // Type of resource (agent, category, user, etc.)
	metadata: text("metadata"), // JSON string with additional data
	ipAddress: text("ip_address"),
	userAgent: text("user_agent"),
	createdAt: integer("created_at", { mode: "timestamp" })
		.notNull()
		.$defaultFn(() => new Date()),
});

export type AuditLog = typeof auditLogs.$inferSelect;
export type NewAuditLog = typeof auditLogs.$inferInsert;
