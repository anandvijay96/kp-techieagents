/**
 * Script to update existing users with roles
 * Run this after adding the role column to the user table
 */

import { db } from "../src/index";
import { user } from "../src/schema/auth";
import { eq } from "drizzle-orm";

async function updateUserRoles() {
	console.log("🔄 Updating user roles...");

	try {
		// Get all users
		const users = await db.select().from(user);
		
		console.log(`Found ${users.length} users`);

		// Update each user
		for (const u of users) {
			// Set role to ENGINEER for testing
			// In production, you'd determine this based on user data
			const role = "ENGINEER"; // Default to ENGINEER for now
			
			await db
				.update(user)
				.set({ role })
				.where(eq(user.id, u.id));
			
			console.log(`✅ Updated user ${u.email} to role: ${role}`);
		}

		console.log("✅ All users updated successfully!");
	} catch (error) {
		console.error("❌ Error updating users:", error);
		process.exit(1);
	}
}

// Run the script
updateUserRoles()
	.then(() => {
		console.log("✅ Script completed");
		process.exit(0);
	})
	.catch((error) => {
		console.error("❌ Script failed:", error);
		process.exit(1);
	});
