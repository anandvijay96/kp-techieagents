/**
 * Seed default categories
 * Run this to populate the categories table with initial data
 */

import { categories, db } from "./index";

const defaultCategories = [
	{
		name: "All Agents",
		slug: "all",
		description: "Browse all AI agents",
		icon: "Star",
		color: "#6366f1",
		showOnLanding: true,
		showOnBrowse: true,
		displayOrder: 0,
	},
	{
		name: "Analytics",
		slug: "analytics",
		description: "Data analysis and visualization agents",
		icon: "BarChart3",
		color: "#8b5cf6",
		showOnLanding: true,
		showOnBrowse: true,
		displayOrder: 1,
	},
	{
		name: "Content",
		slug: "content",
		description: "Content creation and writing agents",
		icon: "MessageSquare",
		color: "#ec4899",
		showOnLanding: true,
		showOnBrowse: true,
		displayOrder: 2,
	},
	{
		name: "Development",
		slug: "development",
		description: "Coding and development assistance agents",
		icon: "Code",
		color: "#10b981",
		showOnLanding: true,
		showOnBrowse: true,
		displayOrder: 3,
	},
	{
		name: "Support",
		slug: "support",
		description: "Customer service and support agents",
		icon: "Users",
		color: "#f59e0b",
		showOnLanding: true,
		showOnBrowse: true,
		displayOrder: 4,
	},
	{
		name: "Marketing",
		slug: "marketing",
		description: "Marketing automation and optimization agents",
		icon: "TrendingUp",
		color: "#3b82f6",
		showOnLanding: true,
		showOnBrowse: true,
		displayOrder: 5,
	},
	{
		name: "Sales",
		slug: "sales",
		description: "Sales automation and CRM agents",
		icon: "Briefcase",
		color: "#ef4444",
		showOnLanding: false, // Not shown on landing initially
		showOnBrowse: true,
		displayOrder: 6,
	},
];

async function seedCategories() {
	console.log("🌱 Seeding categories...");

	try {
		// Check if categories already exist
		const existing = await db.select().from(categories).limit(1);

		if (existing.length > 0) {
			console.log("⚠️  Categories already exist. Skipping seed.");
			return;
		}

		// Insert default categories
		await db.insert(categories).values(defaultCategories);

		console.log(
			`✅ Successfully seeded ${defaultCategories.length} categories!`,
		);
	} catch (error) {
		console.error("❌ Error seeding categories:", error);
		throw error;
	}
}

// Run seed if this file is executed directly
if (import.meta.main) {
	seedCategories()
		.then(() => {
			console.log("✨ Seed complete!");
			process.exit(0);
		})
		.catch((error) => {
			console.error("Failed to seed:", error);
			process.exit(1);
		});
}

export { seedCategories };
