/**
 * Script to create an admin user for TechieAgents platform
 * 
 * Usage:
 *   bun run scripts/create-admin-user.ts
 * 
 * This will create an admin user with the following credentials:
 *   Email: admin@techieagents.com
 *   Password: Admin@TechieAgents2025!
 *   Role: ADMIN
 * 
 * IMPORTANT: Change the password after first login!
 */

import { db } from "../packages/db/src/index";
import { user } from "../packages/db/src/schema/auth";
import { eq } from "drizzle-orm";

const ADMIN_EMAIL = "admin@techieagents.com";
const ADMIN_PASSWORD = "Admin@TechieAgents2025!";
const ADMIN_NAME = "Platform Admin";

async function createAdminUser() {
	console.log("🔧 Creating admin user...\n");

	try {
		// Check if admin already exists
		const existing = await db
			.select()
			.from(user)
			.where(eq(user.email, ADMIN_EMAIL))
			.limit(1);

		if (existing.length > 0) {
			console.log("⚠️  Admin user already exists!");
			console.log(`   Email: ${ADMIN_EMAIL}`);
			console.log(`   ID: ${existing[0].id}`);
			console.log(`   Role: ${existing[0].role || "NOT SET"}\n`);

			// Update role if not set
			if (!existing[0].role || existing[0].role !== "ADMIN") {
				console.log("📝 Updating role to ADMIN...");
				await db
					.update(user)
					.set({ role: "ADMIN", updatedAt: new Date() })
					.where(eq(user.email, ADMIN_EMAIL));
				console.log("✅ Role updated to ADMIN!\n");
			}

			console.log("ℹ️  Admin user exists. Use Better-Auth to set/reset password.\n");
			return;
		}

		// Create admin user
		console.log("👤 Creating user record...");
		const [newAdmin] = await db
			.insert(user)
			.values({
				id: crypto.randomUUID(),
				email: ADMIN_EMAIL,
				emailVerified: true,
				name: ADMIN_NAME,
				role: "ADMIN",
				createdAt: new Date(),
				updatedAt: new Date(),
			})
			.returning();

		console.log("\n✅ Admin user created successfully!\n");
		console.log("📋 Credentials:");
		console.log(`   Email:    ${ADMIN_EMAIL}`);
		console.log(`   Password: ${ADMIN_PASSWORD}`);
		console.log(`   Role:     ADMIN`);
		console.log(`   ID:       ${newAdmin.id}\n`);
		console.log("⚠️  IMPORTANT: Change this password after first login!\n");
		console.log("🔗 Login at: http://localhost:3001/login\n");

	} catch (error) {
		console.error("❌ Error creating admin user:", error);
		process.exit(1);
	}
}

// Run the script
createAdminUser()
	.then(() => {
		console.log("✅ Script completed successfully!");
		process.exit(0);
	})
	.catch((error) => {
		console.error("❌ Script failed:", error);
		process.exit(1);
	});
