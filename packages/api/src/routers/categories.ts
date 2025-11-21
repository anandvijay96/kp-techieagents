import { categories, db } from "@techieagents/db";
import { TRPCError } from "@trpc/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, publicProcedure, router } from "../trpc";

/**
 * Categories Router
 * Handles category management and retrieval
 */

export const categoriesRouter = router({
	/**
	 * Get all categories (public)
	 */
	list: publicProcedure
		.input(
			z
				.object({
					onlyLanding: z.boolean().optional(),
					onlyBrowse: z.boolean().optional(),
				})
				.optional(),
		)
		.query(async ({ input }) => {
			const { onlyLanding, onlyBrowse } = input || {};

			const query = db
				.select()
				.from(categories)
				.orderBy(asc(categories.displayOrder));

			// Apply filters if provided
			let results = await query;

			if (onlyLanding) {
				results = results.filter((cat) => cat.showOnLanding);
			}

			if (onlyBrowse) {
				results = results.filter((cat) => cat.showOnBrowse);
			}

			return results;
		}),

	/**
	 * Get a single category by slug (public)
	 */
	getBySlug: publicProcedure
		.input(z.object({ slug: z.string() }))
		.query(async ({ input }) => {
			const category = await db.query.categories.findFirst({
				where: eq(categories.slug, input.slug),
			});

			if (!category) {
				throw new TRPCError({
					code: "NOT_FOUND",
					message: "Category not found",
				});
			}

			return category;
		}),

	/**
	 * Create a new category (admin only)
	 */
	create: protectedProcedure
		.input(
			z.object({
				name: z.string().min(2).max(50),
				slug: z.string().min(2).max(50),
				description: z.string().optional(),
				icon: z.string(),
				color: z
					.string()
					.regex(/^#[0-9A-F]{6}$/i)
					.optional(),
				showOnLanding: z.boolean().default(false),
				showOnBrowse: z.boolean().default(true),
				displayOrder: z.number().int().min(0).default(0),
			}),
		)
		.mutation(async ({ input, ctx }) => {
			// Check if user is ADMIN (we'll add this role later)
			// For now, only allow certain users
			if ((ctx.session.user as any).role !== "ADMIN") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only admins can create categories",
				});
			}

			try {
				const [category] = await db
					.insert(categories)
					.values(input)
					.returning();

				return {
					success: true,
					category,
				};
			} catch (error) {
				console.error("Error creating category:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to create category",
				});
			}
		}),

	/**
	 * Update a category (admin only)
	 */
	update: protectedProcedure
		.input(
			z.object({
				id: z.string().uuid(),
				name: z.string().min(2).max(50).optional(),
				slug: z.string().min(2).max(50).optional(),
				description: z.string().optional(),
				icon: z.string().optional(),
				color: z
					.string()
					.regex(/^#[0-9A-F]{6}$/i)
					.optional(),
				showOnLanding: z.boolean().optional(),
				showOnBrowse: z.boolean().optional(),
				displayOrder: z.number().int().min(0).optional(),
			}),
		)
		.mutation(async ({ input, ctx }) => {
			if ((ctx.session.user as any).role !== "ADMIN") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only admins can update categories",
				});
			}

			const { id, ...updateData } = input;

			try {
				const [category] = await db
					.update(categories)
					.set({
						...updateData,
						updatedAt: new Date().toISOString(),
					})
					.where(eq(categories.id, id))
					.returning();

				return {
					success: true,
					category,
				};
			} catch (error) {
				console.error("Error updating category:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to update category",
				});
			}
		}),

	/**
	 * Delete a category (admin only)
	 */
	delete: protectedProcedure
		.input(z.object({ id: z.string().uuid() }))
		.mutation(async ({ input, ctx }) => {
			if ((ctx.session.user as any).role !== "ADMIN") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only admins can delete categories",
				});
			}

			try {
				await db.delete(categories).where(eq(categories.id, input.id));

				return {
					success: true,
					message: "Category deleted successfully",
				};
			} catch (error) {
				console.error("Error deleting category:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to delete category",
				});
			}
		}),
});
