import { db, user } from "@techieagents/db";
import { eq } from "drizzle-orm";

// Update all ENTERPRISE users to ENGINEER
// (or update specific user by email if you prefer)

async function updateRoles() {
	console.log("Updating user roles...");
	
	// Update all users to ENGINEER role
	const result = await db
		.update(user)
		.set({ role: "ENGINEER" })
		.where(eq(user.role, "ENTERPRISE"))
		.returning();

	console.log(`Updated ${result.length} user(s) to ENGINEER role:`);
	result.forEach((u) => {
		console.log(`- ${u.email} (${u.name})`);
	});

	process.exit(0);
}

updateRoles().catch((error) => {
	console.error("Error updating roles:", error);
	process.exit(1);
});
