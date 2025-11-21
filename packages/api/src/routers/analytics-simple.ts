import { TRPCError } from "@trpc/server";
import { z } from "zod";
import { protectedProcedure, router } from "../index";

/**
 * Simplified Analytics Router with Mock Data
 * Returns placeholder data until database has real metrics
 */

export const analyticsRouter = router({
	/**
	 * Get engineer's dashboard stats
	 */
	getDashboardStats: protectedProcedure.query(async ({ ctx }) => {
		if ((ctx.session.user as any).role !== "ENGINEER") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only engineers can view dashboard statistics",
			});
		}

		// Return mock data for now
		return {
			totalAgents: 0,
			publishedAgents: 0,
			draftAgents: 0,
			totalDownloads: 0,
			totalViews: 0,
			totalRevenue: 0,
			downloadsTrend: 0,
			viewsTrend: 0,
			revenueTrend: 0,
		};
	}),

	/**
	 * Get per-agent performance metrics
	 */
	getAgentPerformance: protectedProcedure.query(async ({ ctx }) => {
		if ((ctx.session.user as any).role !== "ENGINEER") {
			throw new TRPCError({
				code: "FORBIDDEN",
				message: "Only engineers can view agent performance",
			});
		}

		// Return empty array for now
		return [];
	}),

	/**
	 * Get download trend over specified days
	 */
	getDownloadTrend: protectedProcedure
		.input(z.object({ days: z.number().default(30) }))
		.query(async ({ ctx, input: _input }) => {
			if ((ctx.session.user as any).role !== "ENGINEER") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only engineers can view download trends",
				});
			}

			// Return empty array for now
			return [];
		}),

	/**
	 * Get recent activity (downloads)
	 */
	getRecentActivity: protectedProcedure
		.input(z.object({ limit: z.number().default(10) }))
		.query(async ({ ctx, input: _input }) => {
			if ((ctx.session.user as any).role !== "ENGINEER") {
				throw new TRPCError({
					code: "FORBIDDEN",
					message: "Only engineers can view recent activity",
				});
			}

			// Return empty array for now
			return [];
		}),
});
