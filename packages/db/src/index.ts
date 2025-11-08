import { drizzle } from "drizzle-orm/libsql";
import { createClient } from "@libsql/client";
import * as schema from "./schema";

/**
 * SQLite Database Connection
 * Using libsql for local development - simple, fast, no authentication issues
 * 
 * File location: apps/server/local.db (relative to project root)
 * Can migrate to PostgreSQL for production if needed
 */
const client = createClient({
	url: process.env.DATABASE_URL || "file:./apps/server/local.db",
});

/**
 * Drizzle ORM instance with full schema
 * Provides type-safe queries with db.query.*
 */
export const db = drizzle(client, { schema });

/**
 * Export all schema definitions for use in other packages
 */
export * from "./schema";
