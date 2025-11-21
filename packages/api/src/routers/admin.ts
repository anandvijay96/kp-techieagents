import {
	agentDownloads,
	agentMetrics,
	agents,
	agentViews,
	db,
	user,
} from "@techieagents/db";
import { TRPCError } from "@trpc/server";
import { and, desc, eq, sql } from "drizzle-orm";
import { z } from "zod";
import { protectedProcedure, router } from "../trpc";

/**
 * Admin Router
 * Handles admin-only operations for platform management
 */

export const adminRouter = router({
	/**
	 * Get platform-wide statistics for admin dashboard
	 */
	getPlatformStats: protectedProcedure.query(async ({ ctx }) => {
		// Check if user is an ADMIN
		if (ctx.session.user.role !== "ADMIN") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only admins can view platform statistics",
			});
		}

		try {
			// Total users
			const [totalUsersResult] = await db
				.select({ count: sql<number>`count(*)` })
				.from(user);

			// Total agents
			const [totalAgentsResult] = await db
				.select({ count: sql<number>`count(*)` })
				.from(agents);

			// Published agents
			const [publishedAgentsResult] = await db
				.select({ count: sql<number>`count(*)` })
				.from(agents)
				.where(eq(agents.published, true));

			// Pending agents (not published)
			const [pendingAgentsResult] = await db
				.select({ count: sql<number>`count(*)` })
				.from(agents)
				.where(eq(agents.published, false));

			// Total views
			const [totalViewsResult] = await db
				.select({ count: sql<number>`count(*)` })
				.from(agentViews);

			// Total downloads
			const [totalDownloadsResult] = await db
				.select({ count: sql<number>`count(*)` })
				.from(agentDownloads);

			// Calculate growth percentages (mock for now - would need historical data)
			// In production, compare with previous month's data
			const userGrowth = 12; // +12% from last month
			const agentGrowth = 8;
			const viewGrowth = 15;
			const downloadGrowth = 10;

			return {
				totalUsers: totalUsersResult.count,
				totalAgents: totalAgentsResult.count,
				publishedAgents: publishedAgentsResult.count,
				pendingAgents: pendingAgentsResult.count,
				totalViews: totalViewsResult.count,
				totalDownloads: totalDownloadsResult.count,
				userGrowth,
				agentGrowth,
				viewGrowth,
				downloadGrowth,
			};
		} catch (error) {
			console.error("Failed to fetch platform stats:", error);
			throw new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: "Failed to fetch platform statistics",
			});
		}
	}),

	/**
	 * Get all pending agents for moderation
	 */
	getPendingAgents: protectedProcedure.query(async ({ ctx }) => {
		if (ctx.session.user.role !== "ADMIN") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only admins can view pending agents",
			});
		}

		try {
			const pendingAgents = await db
				.select()
				.from(agents)
				.where(eq(agents.published, false))
				.orderBy(desc(agents.createdAt))
				.limit(50);

			return pendingAgents;
		} catch (error) {
			console.error("Failed to fetch pending agents:", error);
			throw new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: "Failed to fetch pending agents",
			});
		}
	}),

	/**
	 * Approve an agent
	 */
	approveAgent: protectedProcedure
		.input(z.object({ agentId: z.string().uuid() }))
		.mutation(async ({ input, ctx }) => {
			if (ctx.session.user.role !== "ADMIN") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only admins can approve agents",
				});
			}

			try {
				const [updated] = await db
					.update(agents)
					.set({ published: true, updatedAt: new Date().toISOString() })
					.where(eq(agents.id, input.agentId))
					.returning();

				if (!updated) {
					throw new TRPCError({
						code: "NOT_FOUND",
						message: "Agent not found",
					});
				}

				return { success: true, agent: updated };
			} catch (error) {
				console.error("Failed to approve agent:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to approve agent",
				});
			}
		}),

	/**
	 * Reject an agent
	 */
	rejectAgent: protectedProcedure
		.input(z.object({ agentId: z.string().uuid() }))
		.mutation(async ({ input, ctx }) => {
			if (ctx.session.user.role !== "ADMIN") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only admins can reject agents",
				});
			}

			try {
				// For now, we'll just keep it unpublished
				// In the future, could add a "rejected" status or delete it
				const [updated] = await db
					.update(agents)
					.set({ published: false, updatedAt: new Date().toISOString() })
					.where(eq(agents.id, input.agentId))
					.returning();

				if (!updated) {
					throw new TRPCError({
						code: "NOT_FOUND",
						message: "Agent not found",
					});
				}

				return { success: true, agent: updated };
			} catch (error) {
				console.error("Failed to reject agent:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to reject agent",
				});
			}
		}),

	/**
	 * Get all users for user management
	 */
	getAllUsers: protectedProcedure.query(async ({ ctx }) => {
		if (ctx.session.user.role !== "ADMIN") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only admins can view all users",
			});
		}

		try {
			const users = await db
				.select({
					id: user.id,
					name: user.name,
					email: user.email,
					role: user.role,
					emailVerified: user.emailVerified,
					createdAt: user.createdAt,
				})
				.from(user)
				.orderBy(desc(user.createdAt))
				.limit(100);

			return users;
		} catch (error) {
			console.error("Failed to fetch users:", error);
			throw new TRPCError({
				code: "INTERNAL_SERVER_ERROR",
				message: "Failed to fetch users",
			});
		}
	}),

	/**
	 * Update user role
	 */
	updateUserRole: protectedProcedure
		.input(
			z.object({
				userId: z.string(),
				role: z.enum(["ENGINEER", "ENTERPRISE", "ADMIN"]),
			}),
		)
		.mutation(async ({ input, ctx }) => {
			if (ctx.session.user.role !== "ADMIN") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only admins can update user roles",
				});
			}

			try {
				const [updated] = await db
					.update(user)
					.set({ role: input.role, updatedAt: new Date() })
					.where(eq(user.id, input.userId))
					.returning();

				if (!updated) {
					throw new TRPCError({
						code: "NOT_FOUND",
						message: "User not found",
					});
				}

				return { success: true, user: updated };
			} catch (error) {
				console.error("Failed to update user role:", error);
				throw new TRPCError({
					code: "INTERNAL_SERVER_ERROR",
					message: "Failed to update user role",
				});
			}
		}),
});
