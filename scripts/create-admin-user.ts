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

import { eq } from "drizzle-orm";
import { db } from "../packages/db/src/index";
import { user } from "../packages/db/src/schema/auth";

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

			console.log("\n⚠️  User exists. You can now login with:");
			console.log(`   Email: ${ADMIN_EMAIL}`);
			console.log(`   Password: ${ADMIN_PASSWORD}\n`);
			return;
		}

		// Create admin user using Better-Auth API
		console.log("👤 Creating admin user via Better-Auth...");
		
		// Use Better-Auth's signup API to create user properly
		const { auth } = await import("../packages/auth/src/index");
		
		const result = await auth.api.signUpEmail({
			body: {
				email: ADMIN_EMAIL,
				password: ADMIN_PASSWORD,
				name: ADMIN_NAME,
				// Pass role as additional field
				role: "ADMIN",
			},
		});

		if (!result || !result.user) {
			throw new Error("Failed to create admin user via Better-Auth");
		}

		// Update the role to ADMIN (in case additionalFields didn't work)
		await db
			.update(user)
			.set({ role: "ADMIN", updatedAt: new Date() })
			.where(eq(user.id, result.user.id));

		console.log("\n✅ Admin user created successfully!\n");
		console.log("📋 Credentials:");
		console.log(`   Email:    ${ADMIN_EMAIL}`);
		console.log(`   Password: ${ADMIN_PASSWORD}`);
		console.log("   Role:     ADMIN");
		console.log(`   ID:       ${result.user.id}\n`);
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
