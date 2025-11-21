/**
 * Script to delete the admin user (for recreating with Better-Auth)
 */

import { eq } from "drizzle-orm";
import { db } from "../packages/db/src/index";
import { account, user } from "../packages/db/src/schema/auth";

const ADMIN_EMAIL = "admin@techieagents.com";

async function deleteAdminUser() {
	console.log("🗑️  Deleting admin user...\\n");

	try {
		// Find admin user
		const existing = await db
			.select()
			.from(user)
			.where(eq(user.email, ADMIN_EMAIL))
			.limit(1);

		if (existing.length === 0) {
			console.log("ℹ️  No admin user found.\\n");
			return;
		}

		const userId = existing[0].id;
		console.log(`Found admin user: ${userId}`);

		// Delete account records (will cascade delete sessions)
		console.log("Deleting account records...");
		await db.delete(account).where(eq(account.userId, userId));

		// Delete user record
		console.log("Deleting user record...");
		await db.delete(user).where(eq(user.id, userId));

		console.log("\\n✅ Admin user deleted successfully!\\n");
		console.log("Now run: bun run scripts/create-admin-user.ts\\n");
	} catch (error) {
		console.error("❌ Error deleting admin user:", error);
		process.exit(1);
	}
}

// Run the script
deleteAdminUser()
	.then(() => {
		console.log("✅ Script completed successfully!");
		process.exit(0);
	})
	.catch((error) => {
		console.error("❌ Script failed:", error);
		process.exit(1);
	});
